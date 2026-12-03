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

// Establish connection to SQL database
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: pswrd,
    database: "meal_planner",
    port: port
});

// ===========================================================
// CREATE APP DATABASE AND TABLES
// ===========================================================
db.connect((err) => 
    {
        if (err) console.log(`=== ERROR: COULDN'T CONNECT TO DATABASE: ${err} ===`);
        else {
            // Create new database for user to access and store data into
            // const create_database = ` CREATE DATABASE meal_preferences`;

            // db.query(create_database, (err) => {
            //     if (err) console.log(`=== ERROR CREATING DATABASE: ${err}  ===`);
            //     else console.log(`=== DATABASE CONNECTION SUCCESSFUL ===`);
            // });

            console.log(`=== DATABASE CONNECTION SUCCESSFUL ===`);
        };
    }
);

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
// CREATE NEW USER AND STORE PREFERENCES
// ===========================================================
// Save all selected user preferences to database
function savePreferences(user_id, cuisines) {
    ` 
        Save all user's preferred meals to the database for long term storage
        Cache the preferred meals for faster data access while user on app
        Function only used when new user creates an account. Separate API function
        used to update user preferences.

        user_id - integer that uniquely identifies the user
        cuisine - array of the user's preferred cuisines (min 3 cuisines, max 5)
    `
    console.log(`=== SAVING ${cuisines} FOR USER ${user_id} === `);

    // Cache user cuisines for faster retrieval 
    cache.set("preferredCuisines", cuisines);

    // Store each listed cuisine in preferences table
    cuisines.forEach((cuisine) => {
        const insert_cuisine = `INSERT INTO preferences(user_id, cuisine) VALUES(?,?)`;

        db.query(insert_cuisine, [user_id, cuisine,], (err) => {
            if (err) return console.log(`There was an error saving your preferred cuisine`);

        });
    });

    console.log(`=== SUCCESSFULLY SAVED CUISINE PREFERENCES FOR USER ${user_id} ===`);
}

// ===========================================================
<<<<<<< HEAD
// SAVE USER DATA TO DATABASE
// ===========================================================
app.post("/create-user", (req, res) => {
    ` Save user name, budget, and cuisine preferences to database `
    console.log(`=== CREATING NEW USER ===`);
=======
// AUTHENTICATION AND USER CREATION
// ===========================================================
const fetchCuisines = async(id) =>{
    ` Fetch all user preferred cuisines from database`

    const select_prefs = "SELECT cuisine FROM preferences WHERE user_id=?";
    let res = null;

    db.query(select_prefs, [id], (err, result) => {
        if (err) {
            console.log(`=== ERROR: COULDN'T GET USER CUISINES: ${err} ===`);
            res = 500;
        }
        else {
            console.log(result);
            res = result;
        }
    });

    console.log(`RES ${res}`);
    return res;
}

app.post("/login", (req, res) => {
    ` 
        Authenticate user by checking if their credentials exist in the database

        NOTE - Empty arrays returned from a query means the query execution was successful,
        but no matching data was found. Exception handled by returning 404 not found
    `
    // Get and validate user input
    let username = req.body.name;
    const select_user = `SELECT * FROM users WHERE name=?`;

    if (!username) {
        return res.json({
            "status": 404,
            "body": "Please enter your username"
        });
    }

    // Fetch user details (id, name, budget, and preferences) from the database
    db.query(select_user, [username,], async(err, result) => {
        if (err) {
            console.log(`=== ERROR LOCATING PROVIDED USER: ${err} ===`);
            return res.json({
                "status": 400,
                "body": "User not found, please try again"
            });
        } 

        // Alert user if no matching username found
        if (result.length === 0) {
            console.log(` === ERROR: USER NOT FOUND ===`);

            return res.json({
                "status": 400,
                "body": "User not found, please try again"
            });
        }
        else {
            // Return user data if login successful and cache user ID
            console.log(`=== SUCCESSFULLY LOCATED USER ${username}, ID: ${result[0].ID} ===`);

            // Get user's saved cuisines and return as part of response
            const pref_cuisines = await fetchCuisines(result[0].ID);

            if (pref_cuisines === 500) {
                return res.json({
                    "status": 500,
                    "body": "Error getting saved cuisines"
                });
            }

            cache.set("user", result[0]);
            // cache.set("pref_cuisines", pref_cuisines);

            console.log(`Cached user - ${cache.get("user")}`);
            console.log(`Cuisines: ${pref_cuisines}`);

            // Send user data and preferred cuisines to frontend
            return res.json({
                "status": 200,
                "body": {
                    "user": result[0],
                    "cuisines": pref_cuisines
                }
            });
            
        }
    });

   
});

// app.post("/post-preferences", (req, res) => {
//     ` Save user preferences to database`
//     // get all user info
//     const name = req.body.name;
//     const budget = req.body.budget;
//     const cuisines = req.body.cuisine;
>>>>>>> feature/login

    // Parse request to get all user info
    let name = req.body.name;
    let budget = req.body.budget;
    let cuisines = req.body.cuisine;
    console.log(`Passed values: name - ${name}, budget - ${budget}, cuisines - ${cuisines}`);

    // Check that the name hasn't already been taken
    const hasName = `SELECT * FROM users WHERE name=?`;

    db.query(hasName, [name,], (err, result) => {
        console.log(`HasName result: ${JSON.stringify(result)}`);

        if (err) {
            console.log(" === ERROR LOCATING USER === ");
            return res.json({
                "status": 404,
                "body": "Error: Cannot locate provided user"});
        }

        // If a result is returned from this query, then name already taken
        if (result.length > 0) { 
            return res.json({
                "status": 401,
                "body": "Error: Username already taken"
            }); 
        }
        else {
            const insert_user = `INSERT INTO users(name, budget) VALUES(?,?)`;

            db.query(insert_user, [name, budget,], (err, result) => {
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
                    savePreferences(result.insertId, cuisines); 
                    
                    // Store returned user ID in a new user session

                    return res.json({
                        "status": 200,
                        "id": result.insertId,
                        "body": `Successfully created User ${name}`
                    });
                }
            })
        }
    });
});

// ===========================================================
// EXTERNAL API REQUESTS
// ===========================================================
// Sanitize data from API request
function parseResponse(meal) {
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

<<<<<<< HEAD
            parsedMeals.push(newMeal);
        });
        return parsedMeals;

    } catch (err){
        return {"status": 500, "body": `Error parsing meals: ${err}`}
=======
        // Cache parsed data
        cache.set(meal, newMeal);
    } catch {
        console.error("There was an error parsing the data");
>>>>>>> feature/login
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

app.listen(3000, () => {
    console.log("=== WEB SERVER STARTED ===");
});