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
    // useClones: false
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
        else console.log(`=== DATABASE CONNECTION SUCCESSFUL ===`);
    }
);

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