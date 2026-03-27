const express = require('express')
const connectDB = require('./config/db');
const app = express()
dotenv.config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const port = 3000
const cors = require('cors')

// middleware
app.use(cors());
app.use(express.json())

// mongodb connect 
const uri = process.env.MONGODB_URL;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

// create database 
    const db = client.db("book-managment-system");
    const bookcollection = db.collection('books')
// add book 
       app.get('/', async (req,res)=>{
    
        try {
            res.send("welcome to dashbord")
        } catch (error) {
            res.status(403).json({
                error: error.message
            })
        }
    })
    
    app.post('/books', async (req,res)=>{
    
        try {
            const book = await bookcollection.insertOne(req.body)
            res.status(200).json(book)
        } catch (error) {
            res.status(403).json({
                error: error.message
            })
        }
    })
// display all books
app.get('/books', async (req,res)=>{
    const{
        page, 
        limit, 
        genre, 
        minYear, 
        maxYear, 
        author, 
        minPrice, 
        maxPrice, 
        sortBy, 
        order, 
        search
    } = req.query;
    const currentPage = Math.max(1, parseInt(page)||1);
    const perpage = parseInt(limit) || 10;
    const skip = (currentPage -1)* perpage

   const sortoption = {[sortBy || 'title']: order === 'desc' ? -1 : 1}
    try {
            const filter = {};
    if(search){
        filter.$or =[
            {title: {$regex: search, $options: "i"}},
            {description: {$regex: search, $options:"i"}},
            {author: {$regex: search, $options:"i"}},
      
        ]
    }
    if(genre) filter.genre = genre

    if (minYear || maxYear) {
          filter.publishedYear = {
            ...(minYear && { $gte: parseInt(minYear) }),
            ...(maxYear && { $lte: parseInt(maxYear) })
          }
        };
    if (author) filter.author = { $regex: author, $options: "i" };

    if(minPrice || maxPrice){
        filter.price ={
            ...(minPrice && {$gte: parseFloat(minPrice)}),
            ... (maxPrice && {$lte : parseFloat(maxPrice)})

        }
    }
    const sortOptions = { [sortBy || 'title']: order === 'desc' ? -1 : 1 };
        const [book, totalbook ] = await Promise.all([
            bookcollection
            .find(filter)
            .sort(sortOptions)
            .skip(skip)
            .limit(perpage)
            .toArray(),
            bookcollection.countDocuments(filter)])
       // const book = await bookcollection.find(filter).skip(skip).limit(perpage).toArray()
  
        res.status(200).json({
            book,
            totalbook,
            currentPage,
            totalpages: Math.ceil(totalbook/perpage)
        });
    } catch (error) {
        res.status(403).json({
                error: error.message
            })
    }
})

    // 📌 Get Book by ID (GET)
app.get("/books/:id", async (req, res) => {
      const bookId =req.params.id;
      // console.log(bookId)
      try {
        const book = await bookcollection.findOne({
          _id: new ObjectId(bookId),
        });
        if (!book) return res.status(404).json({ message: "Book not found" });
        res.json(book);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

// update books
app.put('/books/:id', async (req,res)=>{
    try {
       const updatebook = await bookcollection.updateOne(
        {_id: new ObjectId(req.params.id)},
        {$set: req.body},
      //  {upsert: true}
       ) ;
       res.json(updatebook)
    } catch (error) {
        res.status(403).json({error: error.message})
    }
})


//delete book 
app.delete('/books/:id', async(req,res)=>{
    try {
        const deletebook = await bookcollection.deleteOne({_id: new ObjectId(req.params.id)})
        res.json(deletebook)
    } catch (error) {
        res.status(403).json({error: error.message})
    }
})

























    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
   // await client.close();
  }
}
run().catch(console.dir);

















app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
