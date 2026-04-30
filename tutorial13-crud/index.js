require("dotenv").config();

const express = require("express");
const { Pool } = require("pg");

const app = express();

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 2,
  ssl: {
    rejectUnauthorized: false
  }
});

const sql_create = `
CREATE TABLE IF NOT EXISTS Books (
  Book_ID SERIAL PRIMARY KEY,
  Title VARCHAR(100) NOT NULL,
  Author VARCHAR(100) NOT NULL,
  Comments TEXT
);
`;

pool.query(sql_create, (err) => {
  if (err) {
    console.log(err.message);
  } else {
    console.log("Books table ready");
  }
});

app.get("/", (req, res) => {
  res.render("index");
});

app.get("/books", (req, res) => {
  const sql = "SELECT * FROM Books ORDER BY Title";

  pool.query(sql, [], (err, result) => {
    if (err) {
      console.log(err.message);
      return res.send("Database error");
    }

    res.render("books", { model: result.rows });
  });
});

app.get("/create", (req, res) => {
  res.render("create", { model: {} });
});

app.post("/create", (req, res) => {
  const sql = "INSERT INTO Books (Title, Author, Comments) VALUES ($1, $2, $3)";
  const book = [req.body.title, req.body.author, req.body.comments];

  pool.query(sql, book, (err) => {
    if (err) {
      console.log(err.message);
      return res.send("Insert error");
    }

    res.redirect("/books");
  });
});

app.get("/edit/:id", (req, res) => {
  const sql = "SELECT * FROM Books WHERE Book_ID = $1";

  pool.query(sql, [req.params.id], (err, result) => {
    if (err) {
      console.log(err.message);
      return res.send("Edit error");
    }

    res.render("edit", { model: result.rows[0] });
  });
});

app.post("/edit/:id", (req, res) => {
  const sql = "UPDATE Books SET Title = $1, Author = $2, Comments = $3 WHERE Book_ID = $4";

  const book = [
    req.body.title,
    req.body.author,
    req.body.comments,
    req.params.id
  ];

  pool.query(sql, book, (err) => {
    if (err) {
      console.log(err.message);
      return res.send("Update error");
    }

    res.redirect("/books");
  });
});

app.get("/delete/:id", (req, res) => {
  const sql = "SELECT * FROM Books WHERE Book_ID = $1";

  pool.query(sql, [req.params.id], (err, result) => {
    if (err) {
      console.log(err.message);
      return res.send("Delete page error");
    }

    res.render("delete", { model: result.rows[0] });
  });
});

app.post("/delete/:id", (req, res) => {
  const sql = "DELETE FROM Books WHERE Book_ID = $1";

  pool.query(sql, [req.params.id], (err) => {
    if (err) {
      console.log(err.message);
      return res.send("Delete error");
    }

    res.redirect("/books");
  });
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Server running");
});