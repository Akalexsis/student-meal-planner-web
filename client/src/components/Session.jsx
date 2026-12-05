// Verifies if a user is currently logged in. Returns UI if no active user session
import { Pressable, Text, View } from "react-native";
import Screen from "../components/Screen";
import { Link, router } from "expo-router";
import { API_URL } from "../utils/config";

export default function Session() {
    return(
        <Screen>
            <Text className="text-5xl/[2] text-yellowAccent font-medium"> WHOOPS! </Text>
            <Text className="text text-lg"> 
                It looks like you aren't logged yet. Click the button below to login.
                Not a user? No worries! You can create a new account    
                <Link className="text-primaryOrange hover:text" href="./app/preferences"> here. </Link>
            </Text>
            <Pressable className="m-auto mt-4 mb-2 p-2 w-20 bg rounded-md
            hover:bg-primaryOrange hover:font-medium"
                onPress={() => router.replace("../login")}
            >
                <Text className="text-primaryGreen text-lg text-center hover:text"> Login </Text>
            </Pressable>
        </Screen>
    )
}