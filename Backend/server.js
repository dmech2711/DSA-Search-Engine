
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import userRoute from './routes/userRoute.js';
import solvedRoute from './routes/solvedRoute.js';
import sheetRoute from './routes/sheetRoute.js';
import searchRoute from './routes/searchRoute.js';
import problemsRoute from './routes/problemsRoute.js';


const app=express();

app.use(cors());
app.use(express.json());
app.use('/solved', solvedRoute);
app.use('/user', userRoute);
app.use('/sheet',sheetRoute);
app.use('/search',searchRoute);
app.use('/',problemsRoute);


app.get('/', (req, res) => {
    res.send('API is working!');
});
const PORT = process.env.PORT || 3030;

app.listen(PORT, '0.0.0.0',(req,res)=>{
    console.log("server started on port " + PORT);
})