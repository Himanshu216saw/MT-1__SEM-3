import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const menuPath = path.join(__dirname, "public", "menu.html");

const foods = [
  { id: 1, foodName: "Pizza", category: "Fast Food", price: 250, availability: true },
  { id: 2, foodName: "Burger", category: "Fast Food", price: 150, availability: true },
  { id: 3, foodName: "Pasta", category: "Italian", price: 180, availability: false },
];

function send(response, statusCode, contentType, body) {
  response.writeHead(statusCode, { "Content-Type": contentType });
  response.end(body);
}

function sendJson(response, statusCode, value) {
  send(response, statusCode, "application/json; charset=utf-8", JSON.stringify(value));
}

function sendHtml(response, statusCode, html) {
  send(response, statusCode, "text/html; charset=utf-8", html);
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Request body is too large"));
        request.destroy();
      }
    });

    request.on("end", () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });

    request.on("error", reject);
  });
}

function hasRequiredFields(food) {
  const requiredFields = ["id", "foodName", "category", "price", "availability"];
  return requiredFields.every((field) =>
    Object.prototype.hasOwnProperty.call(food, field)
  );
}

const server = http.createServer(async (request, response) => {
  const { pathname } = new URL(request.url, `http://${request.headers.host}`);

  if (request.method === "GET" && pathname === "/") {
    sendHtml(
      response,
      200,
      "<!doctype html><html><head><title>Online Food Ordering</title></head><body><h1>Welcome to Our Restaurant</h1><p>Order delicious food online.</p></body></html>"
    );
    return;
  }

  if (request.method === "GET" && pathname === "/foods") {
    const availableFoods = foods.filter((food) => food.availability === true);
    sendJson(response, 200, availableFoods);
    return;
  }

  if (request.method === "GET" && pathname === "/about") {
    sendHtml(
      response,
      200,
      "<!doctype html><html><head><title>About Us</title></head><body><h1>About Our Restaurant</h1><p>Fresh meals prepared with quality ingredients.</p></body></html>"
    );
    return;
  }

  if (request.method === "GET" && pathname === "/menu") {
    fs.readFile(menuPath, "utf8", (error, html) => {
      if (error) {
        sendJson(response, 500, { error: "Unable to read menu file" });
        return;
      }
      sendHtml(response, 200, html);
    });
    return;
  }

  if (request.method === "POST" && pathname === "/add-food") {
    try {
      const food = await readJsonBody(request);

      if (!food || typeof food !== "object" || Array.isArray(food) || !hasRequiredFields(food)) {
        sendJson(response, 400, { error: "Missing required fields" });
        return;
      }

      if (
        typeof food.id !== "number" ||
        typeof food.foodName !== "string" ||
        typeof food.category !== "string" ||
        typeof food.price !== "number" ||
        food.price <= 0 ||
        typeof food.availability !== "boolean"
      ) {
        sendJson(response, 400, { error: "Invalid food details" });
        return;
      }

      if (foods.some((item) => item.id === food.id)) {
        sendJson(response, 400, { error: "A food item with this ID already exists" });
        return;
      }

      foods.push(food);
      sendJson(response, 201, { message: "Food item added successfully", food });
    } catch (error) {
      sendJson(response, 400, { error: error.message });
    }
    return;
  }

  sendJson(response, 404, { error: "Route not found" });
});

server.listen(PORT, () => {
  console.log(`HTTP Server running at http://localhost:${PORT}`);
});
