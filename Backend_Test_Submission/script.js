import {Log}  from "../Logging_Middleware/log.js"

const TOKEN ="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiIxMDAwMDE4ODA1QGRpdC5lZHUuaW4iLCJleHAiOjE3NTgzNTIxMTAsImlhdCI6MTc1ODM1MTIxMCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6ImY0YjUxNjJhLWYxY2QtNDhlNC04YjIwLTZhNWNhMGVjMDc5ZiIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6ImFiaGFzaCBrdW1hciBwYW5kZXkiLCJzdWIiOiJiY2UwZmRjNS0zMDE5LTQ0NDMtYTdhNy0zYzJjODFiYzhhN2EifSwiZW1haWwiOiIxMDAwMDE4ODA1QGRpdC5lZHUuaW4iLCJuYW1lIjoiYWJoYXNoIGt1bWFyIHBhbmRleSIsInJvbGxObyI6IjIyMDEwMjU4MSIsImFjY2Vzc0NvZGUiOiJTa21uZXciLCJjbGllbnRJRCI6ImJjZTBmZGM1LTMwMTktNDQ0My1hN2E3LTNjMmM4MWJjOGE3YSIsImNsaWVudFNlY3JldCI6IlRNc21tRHZBS1h3clpmWFIifQ.9EfjrecEiekSu_Q3DBG41xwCZf7ubkiJGxCd9MJEA5k";

async function submitForm(data) {
  try {
    await Log("frontend", "info", "api", "Submitting form data", TOKEN);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    await Log("frontend", "info", "api", `Form submission simulated for ${data.name}`, TOKEN);

    console.log("Frontend log sent successfully.");
  } catch (err) {
    await Log("frontend", "fatal", "api",` Unexpected error: ${err.message}`, TOKEN);
    console.error(err);
  }
}

submitForm({ name: "Abhash" });