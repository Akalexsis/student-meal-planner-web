import { Link } from "expo-router";
import { Text } from "react-native";
import Screen from "../components/Screen";

export default function Index() {
  ` Allow users to create a new account or login using an existing account `

  return (
    <Screen >
      <Text className="text-5xl/[2] text-yellowAccent font-medium tracking-wide">WELCOME</Text>
      <Text className="text-xl text"> Make meal planning fast, affordable, and stress free! 
        Login or click the button below to get started.
      </Text>

      <Link className="ml-auto mr-auto mt-2 mb-2 p-2 w-28 
                        text-primaryGreen text-lg text-center bg rounded-md
                        hover:bg-primaryGreen hover:text"
                        href="/login">
          Login
      </Link>

      {/* Directs users to the preferences questionnaire */}
      <Link className="ml-auto mr-auto p-2 w-28 text text-lg bg-primaryOrange rounded-md 
      hover:text-primaryOrange hover:bg"
      href="/preferences"> 
        Get Started 
      </Link>
      
    </Screen>
  );
}