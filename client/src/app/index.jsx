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

      <Link className="ml-auto mr-auto mt-2 mb-2 pl-4 pr-4 pt-2 pb-2  
                        text-primaryGreen text-lg text-center
                        bg/100 hover:bg hover:font-medium border-2 border-primaryGreen rounded-medium"
                        href="/login">
          Login
      </Link>

      {/* Directs users to the preferences questionnaire */}
      <Link className="ml-auto mr-auto pl-4 pr-4 pt-2 pb-2 text text-lg bg-primaryOrange" href="/"> 
        Get Started 
      </Link>
      
    </Screen>
  );
}