let io;
module.exports={
 setIo(value){io=value},
 user(id){if(io)io.in('user:'+id).disconnectSockets(true)},
 session(id){if(io)io.in('session:'+id).disconnectSockets(true)},
 kind(kind){if(io)io.in('auth-kind:'+kind).disconnectSockets(true)}
};
