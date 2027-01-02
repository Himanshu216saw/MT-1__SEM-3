import express from "express";

const app = express();
const PORT = 4000;

app.use(express.json());

let foods = [
  { id: 1, foodName: "Pizza", category: "Fast Food", price: 250, availability: true },
  { id: 2, foodName: "Burger", category: "Fast Food", price: 150, availability: true },
  { id: 3, foodName: "Pasta", category: "Italian", price: 180, availability: false },
];

function hasRequiredFields(food) {
  const requiredFields = ["id", "foodName", "category", "price", "availability"];
  return requiredFields.every((field) =>
    Object.prototype.hasOwnProperty.call(food, field)
  );
}

function isValidFood(food) {
  return (
    food &&
    typeof food === "object" &&
    !Array.isArray(food) &&
    hasRequiredFields(food) &&
    typeof food.id === "number" &&
    Number.isInteger(food.id) &&
    food.id > 0 &&
    typeof food.foodName === "string" &&
    food.foodName.trim() !== "" &&
    typeof food.category === "string" &&
    food.category.trim() !== "" &&
    typeof food.price === "number" &&
    Number.isFinite(food.price) &&
    food.price > 0 &&
    typeof food.availability === "boolean"
  );
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

app.get("/", (_request, response) => {
  response.json({
    message: "Online Food Ordering Express API",
    endpoints: [
      "GET /foods",
      "GET /foods/:id",
      "POST /foods",
      "PUT /foods/:id",
      "DELETE /foods/:id",
    ],
  });
});

app.get("/foods", (_request, response) => {
  response.json(foods);
});

app.get("/foods/:id", (request, response) => {
  const id = parseId(request.params.id);
  const food = id === null ? undefined : foods.find((item) => item.id === id);

  if (!food) {
    response.status(404).json({ error: "Food item not found" });
    return;
  }

  response.json(food);
});

app.post("/foods", (request, response) => {
  const food = request.body;

  if (!isValidFood(food)) {
    response.status(400).json({ error: "Missing required fields or invalid food details" });
    return;
  }

  if (foods.some((item) => item.id === food.id)) {
    response.status(400).json({ error: "A food item with this ID already exists" });
    return;
  }

  foods.push(food);
  response.status(201).json({
    message: "Food item added successfully",
    food,
  });
});

app.put("/foods/:id", (request, response) => {
  const id = parseId(request.params.id);
  const index = id === null ? -1 : foods.findIndex((item) => item.id === id);

  if (index === -1) {
    response.status(404).json({ error: "Food item not found" });
    return;
  }

  const updatedFood = request.body;
  if (!isValidFood(updatedFood) || updatedFood.id !== id) {
    response.status(400).json({ error: "Missing required fields or invalid food details" });
    return;
  }

  foods[index] = updatedFood;
  response.json({ message: "Food item updated successfully", food: updatedFood });
});

app.delete("/foods/:id", (request, response) => {
  const id = parseId(request.params.id);
  const index = id === null ? -1 : foods.findIndex((item) => item.id === id);

  if (index === -1) {
    response.status(404).json({ error: "Food item not found" });
    return;
  }

  const deletedFood = foods[index];
  foods = foods.filter((item) => item.id !== id);
  response.json({ message: "Food item deleted successfully", food: deletedFood });
});

app.use((_request, response) => {
  response.status(404).json({ error: "Route not found" });
});

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    response.status(400).json({ error: "Invalid JSON" });
    return;
  }

  console.error(error);
  response.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
