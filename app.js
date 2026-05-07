const express = require('express');
const socket = require('socket.io');
const http = require('http');
const {Chess} = require('chess.js');
const path = require('path');
 

const app = express();
const server = http.createServer(app);
// ek app waala server express handle kar rha tha but socket kehta hai mujhe http ka server bna ke do jisle saath express vaala server link ho or vo server mai run karunga socket hmaara real time cheezon ko handle krta hai means it make changes in the website wthout even reloading using this server
const io = socket(server);

const chess = new Chess();

let players = {};
let CurrentPlayer = 'W';

app.set("view engine","ejs");
app.use(express.static(path.join(__dirname,"public")));

app.get("/", (req,res)=>{
    res.render("index",{title: "Chess Game"});
});

// jab bhi koi hmaare backend se connect hua uski unique information yaha par chalana and for connection of socket in real time we have to establish the connection of socket from backend as well as from frontend then different users were able to connect through socket
io.on("connection", function(uniquesocket){
    console.log("Connected");

    // uniquesocket.on("churan", function(){
    //    io.emit("churan papdi") // server broadcasting the data to all
        
    // })
    // // data received on backend(server) now it decides whether and whom to send the data

    // uniquesocket.on("disconnect",function(){
    //     console.log("disconnected");
        
    // })

    if(!players.white){
        players.white = uniquesocket.id;
        uniquesocket.emit("playerRole", "w");
    }
    else if(!players.black){
        players.black = uniquesocket.id;
        uniquesocket.emit("playerRole","b");
    }
    else{
        uniquesocket.emit("spectatorRole");
    }
    
    uniquesocket.on("disconnect",function(){
        if(uniquesocket.id === players.white){
            delete players.white;
        }
        else if(uniquesocket.id === players.black){
            delete players.black;
        }
    });

    uniquesocket.on("move",(move)=>{
        try{
            if(chess.turn()=='w' && uniquesocket.id!=players.white) return;
            if(chess.turn()=='b' && uniquesocket.id!=players.black) return;
            // jis ne bhi koi move chala vo argument mai uski saari detail aayegi or chess.move() usko move krva dega agar valid move hua agar nhi hua toh err seedha catch statement mai chala jayega
            const result = chess.move(move);
            if(result){
                CurrentPlayer = chess.turn();
                io.emit("move", move);
                // agar result true hai toh usko move krva ke hamne sabko bhej diya vo move frontend pe ki yeh move chal do
                io.emit("BoardState",chess.fen());
                // iska matlab ki move chalke board ki state update krdo aur us state ko show krvaane ka kaam krta hai FEN;
            }
            else{
                console.log("Invalid move:", move);
                uniquesocket.emit("invalidMove", move);
                
            }
        }catch(err){
            console.log(err);
            uniquesocket.emit("invalidMove", move);
            
        }
    })
});

server.listen(3000, function(){
    console.log("listening on the port 3000");
    
})