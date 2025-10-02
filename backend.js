const fastify = require('fastify')({ logger: true });
const { Sequelize, DataTypes } = require('sequelize');
const cors = require('@fastify/cors');

fastify.register(cors, { origin: '*' });

const sequelize = new Sequelize('tododb', 'root', '', {
  host: 'localhost',
  dialect: 'mysql'
});

const Todo = sequelize.define('Todo', {
  task: {
    type: DataTypes.STRING,
    allowNull: false
  },
  completed: {
    type: DataTypes.BOOLEAN,   
    defaultValue: false        
  }
}, {
  freezeTableName: true,
  timestamps: false
});

sequelize.sync({ force: false }).then(() => {
  console.log(" Database synced!");
});


fastify.get('/todos', async () => {
  return await Todo.findAll();
});

fastify.post('/new', async (req, reply) => {
  try {
    const { task, completed } = req.body;
    if (!task) return reply.code(400).send({ error: "Task is required" });

    const todo = await Todo.create({
      task
    });
  
    return reply.code(201).send(todo);
  } catch (err) {
    reply.code(500).send({ error: err.message });
  }
});

fastify.post('/update', async (req, reply) => {
  try {
    const { id, task, completed } = req.body;
    if (!id) return reply.code(400).send({ error: "ID is required" });

    const todo = await Todo.findByPk(id);
    if (!todo) return reply.code(404).send({ error: "Todo not found" });

    if (task !== undefined) todo.task = task;

    if (completed !== undefined) {
      if (typeof completed === "string") {
        todo.completed = completed.toLowerCase() === "true";
      } else {
        todo.completed = completed;
      }
    }

    await todo.save();
    return reply.code(200).send(todo);
  } catch (err) {
    reply.code(500).send({ error: err.message });
  }
});

fastify.post('/delete', async (req, reply) => {
  try {
    const { id } = req.body;
    if (!id) return reply.code(400).send({ error: "ID is required" });

    const todo = await Todo.findByPk(id);
    if (!todo) return reply.code(404).send({ error: "Todo not found" });

    await todo.destroy();
    return reply.code(200).send({ message: "Todo deleted successfully" });
  } catch (err) {
    reply.code(500).send({ error: err.message });
  }
});

fastify.listen({ port: 4000 }, (err, address) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  console.log(`🚀 Server running at ${address}`);
});
