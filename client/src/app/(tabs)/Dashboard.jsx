`
    Render each cuisine category for user
`
import { FlatList, Image, ScrollView, Text, View } from "react-native";
import { useState, useEffect } from "react";
import { useFormContext } from "../../utils/FormContext";
import {response} from "../../utils/seed.js";
import { API_URL } from "../../utils/config.js";

function MealCard({meal}) {
    ` UI container for each meal `
    
    return(
        <View className="m-8 w-120 h-200 bg shadow-md rounded-xl">
            <Image source={{ uri: meal["thumbnail_url"] }}
                    style={{height: 100}} 
                    className="rounded-xl"/>
            <Text className="p-3"> { meal["name"] } </Text>
            <Text className="p-3"> Cook time: { meal["cook_time_minutes"] } minutes | ${ meal["price"]["total"] }</Text>
        </View>
    );
}

export default function Dashboard() {
    `
        Using user prefered cuisines, fetch related meals from Tasty API and display
        meal data.

        VARIABLES:
        error (string) - Stores error messages 
        cuisines (arr: Object) - Stores all meals and data associated with each meal
    `
    // Get all of user's saved cuisine preferences
    // const { preferences } = useFormContext();
    // const preferredCuisine = preferences["cuisine"];
    const [ error, setError ] = useState("");
    const [ cuisines, setCuisines ] = useState({});
    const [ loading, setLoading ] = useState(false);

    // cuisine - the type of cuisine the user prefers to see
    const tempPreferences = ["american", "italian", "desserts"];
    const data = response["resulsts"];
    
    const fetchCuisines = async() => {
        try {
            let response = await fetch(`${API_URL}/get-cuisines`);
            let data = await response.json();

            console.log(`== FETCH RESULTS RESPONSE: ${JSON.stringify(response)}, DATA: ${JSON.stringify(data)}==`);
            setCuisines(data);
        } catch(err) {
            setError(err);
        } finally {
            // Display response regardless of status
            setLoading(false);
        }
    }

    useEffect(() => { fetchCuisines() }, [] );
    
    // Fetch all preferences to render to screen
    return(
        <ScrollView className="flex-1 p-8">
            <Text> 
                Test's Dashboard 
            </Text>
            {/* Display fetched cuisines by category if fetch was successful, else display error message */}
            {
                loading ? <Text>Loading ... </Text> :
                error ? <Text> {error} </Text> :
                tempPreferences && tempPreferences.map((cuisine, key) =>
                    {
                        return(
                            <View key={key}>
                                <Text> {cuisine} </Text>
                                <FlatList
                                    data={data}
                                    renderItem={({item}) => <MealCard meal={item} />}
                                    horizontal
                                />
                            </View>
                        )
                    }
                )
                
            }
        </ScrollView>
    );
};