import { Pressable, Text, View } from "react-native";
import { useState, useEffect } from "react";
import { useFormContext } from "../../utils/FormContext";
import { preferencesMetadata } from "../../utils/preferences_metadata";
import TextInputScreen from "../preferences/TextInputScreen";
import Session from "../../components/Session";

// Editable view of user profile
function EditPreferences() {
    // Store all the input fields for user data
    const fields = [ 
        [ "name", <TextInputScreen id={preferencesMetadata[0]["key"]} inputType={preferencesMetadata[0]["input_type"]}/> ], 
        [ "cuisine",<MultiselectScreen id={preferencesMetadata[1]["key"]} options={preferencesMetadata[1]["input_type"]}/>]
        [ "budget", <TextInputScreen id={preferencesMetadata[2]["key"]} inputType={preferencesMetadata[2]["input_type"]}/> ]
    ];
    
    // Allow users to edit their profile
    return(
        fields && fields.map(([key, field]) => 
            <View key={key} classname="flex-1" >
                <Text classname="text-xl"> { key } </Text>
                <Text classname="text-lg"> { field } </Text> 
            </View>
        )
    );
}

// Static view of user profile
function ViewPreferences() {
    // Get user preferences
    const { preferences } = useFormContext();
    
    // convert preferences into an array to display all elements
    const savedPreferences = Object.entries(preferences);

    return(
        savedPreferences && savedPreferences.map(([key, data]) => 
            <View key={key} classname="flex-1" >
                <Text classname="text-red-500"> {key} </Text>
                <Text classname="text-lg"> {data} </Text> 
            </View>
        )
    );
}

export default function Settings() {
    `
        Allow users to view and edit their profile information
    `
    // Variable toggles between static (read only) and editing states
    const [ isEditing, setIsEditing ] = useState(false);
    const [ error, setError ] = useState("");

    const { session, isActive, updatePreferences, logout, deleteProfile } = useFormContext();
    useEffect(() => { isActive() }, []);
 
    // Update database with user data if user is currently editing, else 
    const handleEdits = async () => {
        if (isEditing) {
            let response = await updatePreferences();

            if (response.status !== 200) {
                setError(response.body);
                return;
            }
        }

        // Toggle between editing and static states
        setIsEditing(!isEditing);
    }

    return(
        // Verify user is logged in before granting access to app
        !session ? <Session /> :

        <View className="flex-1 p-6 bg">
            <Text className="text-5xl/[2] text-primaryGreen text-left font-small"> Settings </Text>
            <Pressable classname="self-end" onPress={() => handleEdits()}>
                <Text className="text-2xl font-md">{ isEditing ? "Save" : "Edit" }</Text>
            </Pressable>

            {/* Toggle between editing and static view of profile based on isEditing value */}
            { error ? <Text> {error} </Text> : null }
            { isEditing ?  <EditPreferences /> : <ViewPreferences /> }

            {/* Logout of current session or delete profile */}
            <Pressable classname="w-screen" onPress={() => logout()}>
                <Text className="mt-8 mb-6 border-2 border-red-500 rounded-md text-red-500 text-lg text-center font-md"> Logout </Text>
            </Pressable>
            <Pressable classname="w-screen" onPress={() => deleteProfile()}>
                <Text className="bg-red-500 rounded-lg text text-lg text-center font-md"> Delete Profile </Text>
            </Pressable>
        </View>
    )
}