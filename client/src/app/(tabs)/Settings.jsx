import { Pressable, Text, View } from "react-native";
import { useState } from "react";
import { useFormContext } from "../../utils/FormContext";
import { preferencesMetadata } from "../../utils/preferences_metadata";
import TextInputScreen from "../preferences/TextInputScreen";

// Editable view of user profile
function EditPreferences() {
    // Store all the input fields for user data
    const fields = { 
        "name" : <TextInputScreen id={preferencesMetadata["name"]["key"]} inputType={preferencesMetadata[0]["input_type"]}/>, 
        // "cuisine" : <MultiselectScreen id={preferencesMetadata["cuisine"]["key"]} options={preferencesMetadata[1]["input_type"]}/>,
        "budget" : <TextInputScreen id={preferencesMetadata[2]["budget"]} inputType={preferencesMetadata[2]["input_type"]}/>
    }
    // allow user to change their set preferences
    return(
        <View>
            <Text> User is currently editing their profile </Text>
        </View>
    )
}

// Static view of user profile
function ViewPreferences() {
    // Get user preferences
    // const { preferences } = useFormContext();
    const preferences = {
        "name": "Kayla",
        "budget": 300
    }

    // convert preferences into an array to display all elements
    const savedPreferences = Object.entries(preferences);
    console.log(savedPreferences);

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

    return(
        <View className="flex-1 p-6 bg">
            <Text className="text-5xl/[2] text-primaryGreen text-left font-small"> Settings </Text>
            <Pressable classname="self-end" onPress={() => setIsEditing(!isEditing)}>
                <Text className="m-2 text-2xl font-md">{ isEditing ? "Save" : "Edit" }</Text>
            </Pressable>

            {/* Toggle between editing and static view of profile based on isEditing value */}
            { isEditing ?  <EditPreferences /> : <ViewPreferences /> }
        </View>
    )
}