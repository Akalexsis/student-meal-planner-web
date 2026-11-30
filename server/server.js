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
const cache = new NodeCache();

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
function parseResponse(meal) {
    `  
        Extract necessary data from API request and save data for each meal as an object
        where each key specifies the type of data being saved. Key values include:
        name - name of the meal, instructions - meal recipe, ingredients - meal
        ingredients, serving_size - meal serving size, ...

        The values are the actual values pulled from the API respone. When parsing the
        data, the keys come directly from the Tasty API documentation. The new object is then cached.
        The cache key is the name of the meal being saved and the value is the object containing
        the parsed API data.
    `
    try {
        console.log(`Current meal: ${meal}`);
        let newMeal = new Object();

        newMeal["name"] = meal["name"];
        newMeal["instructions"] = meal["instructions"];
        newMeal["ingredients"] = meal["sections"][0]["components"];

        newMeal["serving_size"] = meal["num_servings"];
        newMeal["cook_time"] = meal["total_time_minutes"];

        newMeal["mealPrice"] = meal["price"]["total"];
        newMeal["mealImage"] = meal["thumbnail_url"];
        newMeal["mealAltText"] = meal["thumbnail_alt_text"];

        console.log(`Parsed data: ${JSON.stringify(newMeal)}`);

        // Cache all necessary data associated with each meal 
        cache.set(meal, newMeal);
    } catch {
        console.error("There was an error parsing the data");
    }
}

// Fetch data for a specific cuisine and parse response data
async function getCuisines(cuisine) {
    try {
        const response = await fetch(`${process.env.MEALS_ENDPOINT}?from=0&size=1&tags=${cuisine}`,
            {
                headers: {
                    "x-rapidapi-host": "tasty.p.rapidapi.com",
                    "x-rapidapi-key" : process.env.API_AUTH_KEY
                }
            }
        );
        const data = await response.json();
        console.log(`API fetch result: ${data}`);

        // Sanitize each response returned from API call and save to cache
        // let meals = data["results"]

        return data["results"];
    } 
    catch {
        console.error(`New Error`);
    }
};

// Fetch meal data for each preferred cuisine
app.get("/get-cuisines", (req, res) => {
    try {
        // Get array of user preferred cuisines
        let cuisines = cache.get("reccomendCuisines");
        console.log(`USER CUISINES: ${cuisines}`);

        // Set default cuisine values if none are provided
        if (cuisines === undefined) {
            cuisines = ["american", "easy", "desserts"];
            cache.set("reccomendCuisines", cuisines);
        }

        // For each cuisine, make API call to endpoint if cuisine data not already saved
        cuisines.forEach(async (cuisine) => {
            // Check if the current cuisine has already been cached before making a new API call
            const hasCuisine = cache.get(cuisine);
            console.log(`Cached cuisine from hasCuisine: ${hasCuisine}`);

            if (hasCuisine === undefined) {
                let newCuisine = await getCuisines(cuisine);

                res.json({
                            "status": 200, 
                            "body": newCuisine
                        });
            }
            else { 
                res.json({
                            "status": 200, 
                            "body": hasCuisine
                        });
            }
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