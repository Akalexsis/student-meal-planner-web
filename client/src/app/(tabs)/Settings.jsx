import { Pressable, Text, View } from "react-native";
import { useFormContext } from "../../utils/FormContext";

export default function Settings() {
    `
        Allow users to view and edit their selection preferences
    `
    const { preferences, handlePreferences } = useFormContext();

    // convert preferences into an array to display all elements
    const savedPreferences = Object.entries(preferences);
    console.log(`Saved preferences: ${savedPreferences}`);

    const editPreferences = () => {
        // allow user to change their set preferences
        handlePreferences();
    }

    return(
        <View className="flex-1 p-6 bg">
            <Text className="text-5xl/[2] text-primaryGreen text-left font-small"> Settings </Text>
            <Pressable classname="self-end" onPress={editPreferences}>
                <Text className="m-2 text-2xl font-md"> Edit </Text>
            </Pressable>
            {/* map over preferences to display them */}
            {
                savedPreferences && savedPreferences.map(([key, data]) => {
                    return(
                        <View key={key} classname="flex-1" >
                            <Text classname="text-red-500"> {key} </Text>
                            <Text classname="text-lg"> {data} </Text> 
                        </View>
                    );
                })
            }
        </View>
    )
}