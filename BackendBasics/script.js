const http=require("http")
// we are creating a server using http module
// http module is inbuilt module of nodejs

// createServer method takes a callback function which has two parameters req and res
// req is the request from the client
// res is the response from the server
const server=http.createServer((req,res)=>{

    console.log(req.url)
    // url gives the page trying to be accessed on the server
    // this is called routing
    if(req.url=="/about"){
        res.end("About")
    }
    else if(req.url=="/contact"){
        res.end("Contact")
    }
    else res.end("Hello World")
})

server.listen(8000,()=>{
    console.log("Server running on port 8000")
})
// we can access the server on localhost:8000

//npx nodemon filename on the terminal allows us to run the server without restarting it every time we make a change

// npm i express to install express module 