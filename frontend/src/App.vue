<template>
  <div class="container">
    <h1 style="margin-top: 20px">Dashboard | <small style="font-size: 16px; color: #b3b3b3">PJSIP Endpoints</small></h1>
  
    <div class="row" style="margin-top: 30px">
      <div style="margin: 10px; padding: 15px;" class="col-2 text-center card" :class="{'online': exten.devicestate === 'Not in use', 'ocupado': exten.devicestate === 'In use', 'offline': exten.devicestate === 'Unavailable'}" v-for="exten in extens">
        <h4>Ramal: {{ exten.objectname }}</h4>
        <strong>Status:</strong> {{  exten.devicestate }}
      </div>
    </div>
  </div>
</template>
<script>
import axios from 'axios';
import { io } from 'socket.io-client';

export default {
  data() {
    return {
      extens: []
    }
  },
  async mounted(){
    const { data } = await axios.get('http://api.dashboard.local/endpoints');

    this.extens = data.extens;

    let socket = io('http://api.dashboard.local');

    socket.on('connect', () => {
      console.log('Socket conectado:', socket.id)
    });

    socket.on("devicestatechange", (payload) => {
      this.extens.forEach(exten => {
        if(exten.objectname == payload.exten){
          exten.devicestate = payload.state;
        }
      });

      console.log('devicestatechange recebido:', payload);
    })
  }
}
</script>
<style scoped>
  .online {
    background-color: green;
    color: white;
  }

  .ocupado {
    background-color: darkred;
    color: white;
  }

  .offline {
    color: black;
  }
</style>
