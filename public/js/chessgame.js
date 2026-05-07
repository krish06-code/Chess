 

const socket = io();
// through only this line the connection is established from the frontend side to the server side 
// and when some other user is also login through same url it also establishes the connection because now in both frontend and backend socket is running as website is loaded this js file runs and thats why this happens
// basically it means the frontend and backend both is Connected to the server

// socket.emit("churan");
// // sending message to server through frontend

// socket.on("chran papdi", function(){
//     console.log("churan papdi received");
//     // the data received from backend(server)
//     // the user that is logged in first received the message of all the users that are connected or logged in later
// })

const chess = new Chess();
const boardElement = document.querySelector(".chessBoard");

let draggedPiece = null;
let sourceSquare = null;
let playerRole = null;

const renderBoard = ()=>{

    const board = chess.board();

    boardElement.innerHTML="";

    board.forEach((row,rowindex)=>{

        row.forEach((square,squareindex)=>{

            const squareElement = document.createElement("div");

            squareElement.classList.add(
                "square",
                (rowindex + squareindex)%2===0 ? "light" : "dark"
            );
            // this is the white and black pattern of the chess board

            squareElement.dataset.row = rowindex;
            squareElement.dataset.col = squareindex;

            if(square){

                const pieceElement = document.createElement("div");

                pieceElement.classList.add(
                    "piece",
                    square.color === "w" ? "white" : "black"
                );

                // this function is used to get the faces of the hooks pawns king and queens
                pieceElement.innerText = getPieceUnicode(square);

                pieceElement.draggable = playerRole === square.color;

                pieceElement.addEventListener("dragstart",(e)=>{

                    if(pieceElement.draggable){

                        draggedPiece = pieceElement;

                        sourceSquare = {
                            row: rowindex,
                            col: squareindex
                        };

                        e.dataTransfer.setData("text/plain","");
                        // this is the neccesity for the smooth working of draggable feature
                    }
                });

                pieceElement.addEventListener("dragend",(e)=>{

                    draggedPiece = null;
                    sourceSquare = null;
                });

                squareElement.appendChild(pieceElement);
                // this means peeche vaale square pe aage vaala piece pyaada attach kar diya hai
            }

             squareElement.addEventListener("dragover",(e)=>{
                e.preventDefault();
                // this is used when we drag any square square other than the squares having the pieceElement attached on it
             });

             squareElement.addEventListener("drop",function(e){
                e.preventDefault();
                // this is used to prevent the default functionality of drop as we have to the things on our own
                if(draggedPiece){
                    const targetSource={
                        row: parseInt(squareElement.dataset.row),
                        col: parseInt(squareElement.dataset.col)
                    };
                    handleMove(sourceSquare,targetSource);
                    // this will handle the move from source to target
                }
             });
             boardElement.append(squareElement);
        });
    });

    if(playerRole==='b'){
        boardElement.classList.add("flipped");
    }else{
        boardElement.classList.remove("flipped");
    }
};

const handleMove = (source,target)=>{
        const move={
            from:`${String.fromCharCode(97+source.col)}${8-source.row}` ,
            to:`${String.fromCharCode(97+target.col)}${8-target.row}` ,
            promotion:'q'
        };

        socket.emit("move",move);
};

// this function is used to get the faces of the hooks pawns king and queens
const getPieceUnicode = (piece)=>{

    const pieces = {

        pw : "♙",
        pb : "♟",

        rw : "♖",
        rb : "♜",

        nw : "♘",
        nb : "♞",

        bw : "♗",
        bb : "♝",

        qw : "♕",
        qb : "♛",

        kw : "♔",
        kb : "♚"
    };

    return pieces[piece.type + piece.color];
};

socket.on("playerRole", function(role){
    playerRole=role;
    renderBoard();
});

socket.on("spectatorRole",function(){
    playerRole=null;
    renderBoard();
});

socket.on("BoardState",function(fen){
    chess.load(fen);
    renderBoard();
});

socket.on("move",function(move){
    chess.move(move);
    renderBoard();
})

renderBoard();
// console.log(pieceElement.draggable);