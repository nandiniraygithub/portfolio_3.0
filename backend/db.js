import { MongoClient } from "mongodb";

let connecting;

// A client whose first connection failed stays closed, so it is thrown away and
// the next request starts with a new one.
function connect() {
  if (!connecting) {
    const client = new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    connecting = client.connect().catch(async (err) => {
      connecting = undefined;
      await client.close();
      throw err;
    });
  }
  return connecting;
}

const messages = async () =>
  (await connect()).db(process.env.MONGODB_DB || "portfolio").collection("messages");

export async function pingDb() {
  await (await connect()).db("admin").command({ ping: 1 });
}

export async function saveMessage(data) {
  const { insertedId } = await (await messages()).insertOne({
    ...data,
    createdAt: new Date(),
    emails: { notification: false, thankYou: false },
  });
  return insertedId;
}

export async function markEmails(id, emails) {
  await (await messages()).updateOne({ _id: id }, { $set: { emails } });
}

export async function closeDb() {
  const client = await connecting?.catch(() => undefined);
  await client?.close();
}
