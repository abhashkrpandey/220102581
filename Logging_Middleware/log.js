import  axios  from "axios";

const TEST_SERVER_URL = "http://20.244.56.144/evaluation-service/logs";

export async function Log(stack, level, packageName, message, token) {
  const payload = { stack, level, package: packageName, message };

  try {
    const res = await axios.post(TEST_SERVER_URL, payload, {
      headers: {
        Authorization: ` Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });
    console.log([`${level.toUpperCase()}`] [`${stack}`] [`${packageName}`] `${message}`);
    return res.data; 
  } catch (err) {
    console.error("Failed to send log:", err.response?.data || err.message);
  }
}
