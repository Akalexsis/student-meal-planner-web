`
    Render each cuisine category for user
`
import { FlatList, Image, Pressable, ScrollView, Text, View } from "react-native";
import { useState, useEffect } from "react";
import { preferences, useFormContext } from "../../utils/FormContext.jsx";
import { API_URL } from "../../utils/config.js";
import Session from "../../components/Session.jsx";

function MealCard({meal}) {
    ` UI container for each meal `
    const [ inCart, setInCart ] = useState(false);

    const toCart = (ingredients) => {
        setInCart(!inCart);
    }

    return(
        <View className="m-8 w-120 h-200 bg shadow-md rounded-xl">
            <Image source={{ uri: meal["mealImage"] }}
                    style={{height: 100}} 
                    className="rounded-xl"/>
            <Text className="p-3"> { meal["name"] } </Text>
            <Text className="p-3"> Cook time: { meal["cook_time"] } minutes | ${ meal["mealPrice"] }</Text>
            <Pressable 
                className=""
                onPress={() => toCart()}
            >
                <Text> { inCart ? "In Cart" : "Add to Cart" }</Text>
            </Pressable>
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
        mealType (arr: str) - Stores the different meal categories users can choose from
    `
    const { preferences, session, isActive } = useFormContext();
    const [ error, setError ] = useState("");
    const [ loading, setLoading ] = useState(true);

    const [ mealType, setMealType ] = useState([]);
    const [ cuisines, setCuisines ] = useState({});
    
    // Verify active user session before granting user access to app
    useEffect(() => { isActive() }, []);

    const fetchCuisines = async() => {
        try {
            const response = await fetch(`${API_URL}/get-cuisines`);
            const data = await response.json();
            const body = data["body"]

            console.log(`Dashboard response: ${body}`);
            // extract cuisine labels and their details
            setMealType(Object.keys(body));
            setCuisines(body);
        } catch(err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { fetchCuisines() }, [] );
    
    // Fetch all preferences to render to screen
    return(
        !session ? <Session /> :
        <ScrollView className="flex-1 p-6 bg">
            <Text className="text-5xl/[2] text-primaryGreen text-left font-small"> 
                { preferences["name"] }'s Dashboard 
            </Text>
            {/* Display fetched cuisines by category if fetch was successful, else display error message */}
            {
                loading ? <Text>Loading ... </Text> :
                error ? <Text> {error} </Text> :
                mealType && mealType.map((type, key) =>
                    {
                        return(
                            <View key={key}>
                                <Text classname="text-secondaryGreen text-lg"> {type} </Text>
                                <FlatList
                                    data={cuisines[type]}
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