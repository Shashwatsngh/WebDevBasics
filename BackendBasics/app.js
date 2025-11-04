// express is like a toolkit which makes it easier to create server and handle routing
// express is built using http module of nodejs

const express = require("express")
// app=express() creates an express application i.e. opens the toolkit to be used 
const app=express()

app.set("view engine", "ejs")

// get creates a route for the specified url
// it has two parameters, the url and a callback function which has two parameters req and res
// req is the request from the client
// res is the response from the server 

app.get("/", (req, res) =>
{
    // render method renders the specified file from the views folder 
    res.render("index")
})

app.get("/about",(req,res)=>{
    res.send("About")
})

app.get("/contact",(req,res)=>{
    res.send("Contact")
})

// listen method makes the server listen on the specified port
app.listen(8000,()=>{
    console.log("Server running on port 8000")
})

//res.send() is the correct method to send data to the client using express

// middleware is a function which has access to req and res objects, it is basically a function which is executed before the request is processed. it will be executed for every request made to the server
// app.use() is used to create a middleware
// next is a function which is used to pass the control to the next middleware function or to the route handler if there are no more middleware functions
// if next() is not called then the request will be left hanging and the client will not receive any response
// so it is important to call next() in the middleware function
// there are three types of middleware
// 1. custom  middleware
// 2. builtin middleware
// 3. third party middleware
// this is a custom middleware
app.use((req,res,next)=>{
    console.log("New request made")
    return next()
})


// all the middleware functions are executed in the order they are defined
var morgan = require('morgan');
// this is a third party middleware
app.use(morgan('dev'))
// sample output 
// GET /.well-known/appspecific/com.chrome.devtools.json 404 2.269 ms - 187


// morgan is a third party middleware which is used to log the details of the request made to the server
// 'dev' is a predefined format string which tells morgan to log the details in a specific format

// now we will see how to create a middleware for a specific route

app.get("/sample ", (req, res, next) =>
{
    // this middleware will be executed only for this route
    // make sure to call next() to pass the control and that the three arguments are present in the callback function
    console.log("Route specific middleware")
    next()
}, (req, res) =>
{
    // ths is the route handler or response for the route
    res.send("This is a route specific middleware")
})