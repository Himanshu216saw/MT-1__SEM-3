# MT1 Lab Examination - Online Food Ordering

Node.js HTTP module and Express.js application using in-memory JavaScript arrays.

## Run

From the current `online-food` folder:

```powershell
cd .\MT1-LABEXAM\FoodOrdering
npm install
npm run start:http
npm run start:express
```

If you are already in the `MT1-LABEXAM` repository folder, use:

```powershell
cd .\FoodOrdering
```

Run `npm run start:http` and `npm run start:express` in separate terminals. The HTTP server runs on port 3000 and the Express server runs on port 4000.

## HTTP Server

- `GET /`
- `GET /foods`
- `GET /about`
- `GET /menu`
- `POST /add-food`

## Express API

- `GET /foods`
- `GET /foods/:id`
- `POST /foods`
- `PUT /foods/:id`
- `DELETE /foods/:id`
