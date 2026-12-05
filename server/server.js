// Import all necessary modules for app 
require('dotenv').config(); 

const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const path = require("path");
const NodeCache = require("node-cache");

// ===========================================================
// CREATE WEB SERVER AND SETUP SERVER CONFIGURATIONS
// ===========================================================
const app = express();

app.use(express.static(path.join(__dirname, "public")));
app.use(cors());
app.use(express.json());
const port = 3306;

const pswrd = process.env.PASSWORD;
const cache = new NodeCache({
    stdTTL: 3600,
    checkperiod: 3600,
    deleteOnExpire: true,
    useClones: false
});

// ===========================================================
// CREATE APP DATABASE AND TABLES
// ===========================================================
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: pswrd,
    database: "meal_planner",
    port: port
});

db.connect((err) => {
    if (err) console.log(`=== ERROR: COULDN'T CONNECT TO DATABASE: ${err} ===`);
    else {
        console.log(`=== DATABASE CONNECTION SUCCESSFUL ===`);
        // Create new database for user to access and store data into
        // const create_database = ` CREATE DATABASE meal_preferences`;

        // db.query(create_database, (err) => {
        //     if (err) console.log(`=== ERROR CREATING DATABASE: ${err}  ===`);
        //     else console.log(`=== DATABASE CONNECTION SUCCESSFUL ===`);
        // });
    }
})

// Create users table to store user information - id, name, and budget
// const create_users = ` CREATE TABLE IF NOT EXISTS users 
//                         (id INT AUTO_INCREMENT PRIMARY KEY, 
//                         name VARCHAR(50), 
//                         budget FLOAT)`;
// db.query(create_users, (err) => {
//     if (err) console.log(`=== ERROR CREATING USERS TABLE ${err} ===`);
//     else console.log(`=== USERS TABLE SUCCESSFULLY CREATED ===`);
// })

// Create preferences table to store user meal preferences. user_id references id in user table
// const create_preferences = ` CREATE TABLE IF NOT EXISTS preferences 
//                             (user_id INT, cuisine varchar(50))`;
// db.query(create_preferences, (err) => {
//     if (err) console.log(`=== ERROR CREATING TABLE: ${err}  ===`);
//     else console.log(`=== PREFERENCES TABLE SUCCESSFULLY CREATED ===`);
// });

// ===========================================================
// AUTHENTICATION AND USER CREATION
// ===========================================================
app.get("/session", (req, res) => {
    // Check if there is an active user session for app security
    const isSession = cache.has("user");

    // If no active session, prevent authorization into app
    if (!isSession) {
        return res.json({
            "status": 400,
            "body" : "No active user session"
        });

    } else {
        return res.json({
            "status": 200,
            "body" : "Active user session"            
        })
    }
});

app.post("/create-user", (req, res) => {
    ` Save user name, budget, and cuisine preferences to database `
    const { name, budget, cuisine } = req.body; // Parse request to get all user info
    console.log(`Passed values: name - ${name}, budget - ${budget}, cuisines - ${cuisine}`);

    // Check that the name hasn't already been taken
    const hasName = `SELECT * FROM users WHERE name=?`;
    const insert_user = `INSERT INTO users(name, budget) VALUES(?,?)`;
    const insert_cuisine = `INSERT INTO preferences(user_id, cuisine) VALUES(?,?)`;

    db.query(hasName, [name,], (err, result) => {
        if (err) {
            console.log(" === ERROR LOCATING USER === ");
            return res.json({
                "status": 500,
                "body": "Error: Failed to process request"});
        }

        // If a result is returned from this query, then name already taken
        if (result.length > 0) { 
            return res.json({
                "status": 400,
                "body": "Error: Username already taken"
            }); 
        }
        else {
            db.query(insert_user, [name, budget,], async(err, result) => {
                console.log(`Insert user result: ${JSON.stringify(result)}`);

                if (err) {
                    console.log(` === ERROR CREATING NEW USER: ${err} === `);
                    return res.json({ 
                        "status": 500,
                        "body": `Error: Cannot create a new user, ${err}`
                    });
                }
                else { 
                    console.log(` === SUCCESSFULLY CREATED NEW USER === `);
                    // Store returned user ID in a new user session
                    cache.set("user", { "ID": result.insertId, "name": name, "budget": budget });
                    cache.set("mealTags", [cuisine]);

                    // db.query(insert_cuisine, [result.insertId, cuisine], (err, result) => {
                    //     console.log(result);

                    //     if (err) console.log(" == ERROR INSERTING CUISINES ");
                    //     else {
                    //         console.log(` == SUCCESSFULLY INSERTED CUISINES ==`);
                    //         cache.set("mealTags", cuisine);

                    //         return res.json({
                    //             "status": 200,
                    //             "body": {
                    //                 "user": {
                    //                     "name" : name,
                    //                     "cuisine" : cuisine,
                    //                     "budget" : budget,
                    //                 },
                    //             }
                    //         });
                    //     }
                    // });

                    return res.json({
                            "status": 200,
                            "body": "Successfully created new user"
                        });
                    }
        });
        }
    });
});

app.post("/login", (req, res) => {
    ` 
        Authenticate user by checking if their credentials exist in the database

        NOTE - Empty arrays returned from a query means the query execution was successful,
        but no matching data was found. Exception handled by returning 404 not found
    `
    try {
        const username = req.body.name; // Get and validate user input
        let userData = new Object(); // Stores user data pulled from database

        // Queries to fetch user data (id, name, cuisines, budget)
        const select_user = `SELECT * FROM users WHERE name=?`;
        const select_prefs = "SELECT * FROM preferences WHERE user_id=?";

        // Validate input before fetching user data
        if (!username) {
            return res.json({ "status": 400, "body": "Please enter your username" });
        }

        // Fetch user id,name, and budget from the database
        const result = db.query(select_user, [username,], (err, result) => {
            if (err) {
                console.log(err);
                return res.json({ 
                    "status": 400,
                    "body": "User not found, please try again"
                });
            }

            //  Empty result means no user found
            if (result.length == 0) {
                return res.json({
                    "status": 400,
                    "body": "User not found, please try again"
                });

            }
            else {
                // Store user data if login successful
                console.log(`=== SUCCESSFULLY LOCATED USER ===`);
                userData = result[0];

                cache.set("user", userData);
                // Fetch all user cuisines and save to cache
                db.query(select_prefs, [result[0].ID], (err, result) => {
                    if (!err) {
                        const tags = result.map((item) => item.cuisine);

                        userData["mealTags"] = tags;
                        cache.set("mealTags", tags);
                    }

                    console.log(userData);

                    return res.json({
                        "status": 200,
                        "body": {
                            "user": userData,
                        }
                    });
                });
                
            }
        });

    } catch (err) {
        return res.json({
            "status": 500,
            "body": `Internal error: ${err}`
        });
    }
});

// ===========================================================
// UPDATE AND DELETE USER DATA
// ===========================================================
app.post("/update-preferences", (req, res) => {
    ` 
        Update database with new user data. If no new data is provided, use cached data
    `
    try {
        const { name, budget, cuisine } = req.body; // Get and validate user input
        const user = cache.get("user");
        const meals = cache.get("mealTags")

        const update_user = `UPDATE users SET name = ?, budget=? WHERE id=?`
        const update_cuisines = `UPDATE preferences SET cuisine = ? WHERE user_id=?`

        // Update user name, budget, and preferences from the database
        db.query(update_user, 
            [ name || user["name"], 
              budget || user["budget"], 
              user["ID"]
            ], 
            (err, result) => {
                if (err) {
                    return res.json({ 
                        "status": 400,
                        "body": `Error processing your request: ${err}`
                    });

                }
                else {
                //     db.query(update_cuisines, [ cuisine || meals ], (err, result) => {
                //         if (err) console.log(" == ERROR UPDATING CUISINES ");
                //         else {
                //             console.log(" == SUCCESSFULLY UPDATED CUISINES ");

                //             return res.json({
                //                 "status": 200,
                //                 "body": "Successfully updated user data"
                //             });
                //         }
                //     });
                    cache.flushAll();

                    return res.json({
                        "status": 200, 
                        "body" : "Successfully deleted user profile"
                    });
                }
            });
        
    } catch (err) {
        return res.json({
            "status": 500,
            "body": `Internal server error: ${err}`
        });
    }
});

app.get("/delete-user", (req,res) => {
    try {
        // Clear database of all user information
        const user = cache.get("user");

        const delete_user = "DELETE FROM users WHERE ID=?";
        const delete_prefs = "DELETE FROM preferences WHERE ID=?";

        db.query(delete_user, [user.ID,],  (err, result) => {
            console.log(result);

            if (err) {
                return res.json({
                    "status": 400, 
                    "body" : "You are unauthorized to delete this profile"
                });

            } else {
                console.log(" == SUCCESSFULLY DELETED USER == ");

            //     db.query(delete_prefs, [user.ID,], (err, result) => {
            //         if (err) console.log(" == ERROR DELETING CUISINES ");
            //         else {
            //             console.log(" == SUCCESSFULLY DELETED CUISINES ");
            //             cache.flushAll();

            //             return res.json({
            //                 "status": 200, 
            //                 "body" : "Successfully deleted user profile"
            //             });
            //         }
            //     });
            // }
                cache.flushAll();

                return res.json({
                    "status": 200, 
                    "body" : "Successfully deleted user profile"
                });
            }   
        });
    } catch (err) {
        return res.json({
            "status": 500, 
            "body" : `Error deleting user profile: ${err}`
        });
    }
});

// ===========================================================
// EXTERNAL API REQUESTS
// ===========================================================
// Sanitize data from API request
function parseResponse(meals) {
    `  
        Extract necessary data from API request and save data for each meal as an object.
        Object keys specify the type of data being saved including:
        name - name of the meal, instructions - meal recipe, ingredients - meal
        ingredients, serving_size - meal serving size, ...

        The values are the actual values pulled from the API respone. When parsing the
        data, the keys come directly from the Tasty API documentation. The new object is then 
        added to an array parsedMeals.
    `
    try {
        // Store all parsed meals
        let parsedMeals = [];

        // Extract necessary data from each meal and save parsed result to parsedMeals
        meals.forEach((meal) => {
            let newMeal = new Object();

            newMeal["name"] = meal["name"];
            newMeal["instructions"] = meal["instructions"];
            newMeal["ingredients"] = meal["sections"][0]["components"];

            newMeal["serving_size"] = meal["num_servings"];
            newMeal["cook_time"] = meal["total_time_minutes"];

            newMeal["mealPrice"] = meal["price"]["total"];
            newMeal["mealImage"] = meal["thumbnail_url"];
            newMeal["mealAltText"] = meal["thumbnail_alt_text"];

            parsedMeals.push(newMeal);
        });
        return parsedMeals;

    } catch (err){
        return {"status": 500, "body": `Error parsing meals: ${err}`}
    }
}

// Fetch data for a specific cuisine tag and parse response data
async function getCuisines(cuisine) {
    try {
        const response = await fetch(`${process.env.MEALS_ENDPOINT}?from=0&size=7&tags=${cuisine}`,
            {
            headers: {
                "x-rapidapi-host": "tasty.p.rapidapi.com",
                "x-rapidapi-key" : process.env.API_AUTH_KEY
            }
            }
        );
        const data = await response.json();

        // Parse API response 
        let meals = parseResponse(data["results"]);
        return meals;
    } 
    catch (err) {
        return {"status": 500, "body": `Error fetching meals: ${err}`}
    }
};

// Fetch meal data for each preferred cuisine
app.get("/get-cuisines", async (req, res) => {
    try {
        // Save meal data for each meal in object to return all data in one API response
        let cuisinesResponse = new Object();

        // Get array of user preferred cuisines
        let cuisineTags = cache.get("mealTags");
        console.log(`Tags: ${cuisineTags}`);

        // Set default cuisine values if no preferences are provided
        if (cuisineTags === undefined) {
            cuisineTags = ["north_american", "easy", "desserts"];
            cache.set("mealTags", cuisineTags);
        }

        // Retrieve tag data from cache or make API call to endpoint if tag data not already saved
        await Promise.all(
            cuisineTags.map(async (tag) => {
                const hasTag = cache.get(tag);

                // Store cuisine tag and data if it exists in cache, else fetch meal data
                if (hasTag === undefined) {
                    const newMeals = await getCuisines(tag);

                    cache.set(tag, newMeals);
                    cuisinesResponse[tag] = newMeals
                }
                else { 
                    cuisinesResponse[tag] = hasTag;
                }
            })
        );
        console.log(cuisinesResponse);

        res.json({
            "status": 200, 
            "body": cuisinesResponse
        });
        
    } catch (error) {
        res.json({
            "status": 500, 
            "body": `Failed to fetch cuisines: ${error}`,
        });
    }
    
});

// ===========================================================
// LOGOUT
// ===========================================================
app.get("/logout", (req, res) => { 
    cache.flushAll();
    res.json({ "status": 200 });
});

app.listen(3000, () => {
    console.log("=== WEB SERVER STARTED ===");
});