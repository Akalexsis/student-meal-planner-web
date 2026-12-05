`Store frequently accessed data used in various parts of the app`

export const API_URL = "http://localhost:3000";

export const isActive = async() => {
    try {
        const response = await fetch(`${API_URL}/session`);
        const data = await response.json();

        return data["status"];
    } catch (err) {
        console.log(`Error authenticating user`);
    }
}