const express = require('express');
const app = express();

// path module
const path = require('path');

app.set('view engine', 'ejs');
 
// Static Files folder
// we dont need to include 'public' in the url path while accessing static files like stylesheets, images, js files etc. in the ejs files
app.use(express.static(path.join(__dirname, 'public')));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get('/', (req, res) => {
    res.render("index");
});

// dynamic routing example
// the colon(:) before username indicates that it's a route parameter and username is a variable part of the URL, so it can be any value
// in the response, we access this value using req.params.username
// now we have two route parameters: username and id and they are dynamic
app.get('/profile/:username/:id', (req, res) => {
    res.send(`You requested to see the profile of ${req.params.username} with ID ${req.params.id}`);
});

app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
});