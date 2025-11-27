const app = require('express')();
const http = require('http').createServer(app);
const cors = require('cors');
const { Server } = require('socket.io');
const asteriskManager = require('asterisk-manager');
const { on } = require('events');

app.use(cors());

/* O socket.io rodando */
const io = new Server(http, {
    cors: {
        origin: 'http://dashboard.local',
        methods: ['GET', 'POST']
    }
});

const ami = new asteriskManager(5038, '127.0.0.1', 'alunoasterisk', 'aluno123456', true);

/* Mantem conexao aberta */
ami.keepConnected();

app.get('/endpoints', (req, res) => {
    let extens = [];

    const onEndpoint = (event) => {
        extens.push(event);
    }

    ami.on('endpointlist', onEndpoint);

    ami.once("endpointlistcomplete", (event) => {
        // Remove o listernet para nao acumular em prox requisições
        ami.removeListener('endpointlist', onEndpoint);

        res.json({extens});
    });

    ami.action({
        action: 'PJSIPShowEndpoints'
    }, function(err, result) {
        if(err){
            console.log("#### ERRO: " + JSON.stringify(err));
            ami.removeListener("endpointlist", onEndpoint);

            if (!res.headersSent) {
                return res.status(500).json({ error: err });
            }
        }
    });
});

ami.on("devicestatechange", function(event) {
    console.log("\r\n \r\n ### EVENTO: "+JSON.stringify(event));

    if(event.state == "INUSE"){
        event.state = "In use";
    }else if(event.state == "NOT_INUSE"){
        event.state = "Not in use";
    }else if(event.state == "UNAVAILABLE"){
        event.state = "Unavailable";
    }else if(event.state == "RINGING"){
        event.state = "In use";
    }

    let exten = "";
    let deviceSplit = event.device.split("/");
    if(deviceSplit[1]){
        exten = deviceSplit[1];
    }

    io.emit("devicestatechange", {
        exten: exten,
        device: event.device,
        state: event.state
    })
})


http.listen(3000, function(){
    console.log("Servidor rodando na porta 3000");
})
