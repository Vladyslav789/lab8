const http = require("http");
const fs = require("fs");
const url = require("url");
const path = require("path");
const { Transform } = require("stream");

const upperCaseTransform = new Transform({
  transform(chunk, encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  },
});

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);

  if (req.method === "GET" && parsedUrl.pathname === "/upper") {
    const fileName = parsedUrl.query.fileName;

    if (!fileName) {
      res.statusCode = 400;
      return res.end("Missing fileName");
    }

    const filePath = path.join(process.cwd(), fileName);

    if (!fs.existsSync(filePath)) {
      res.statusCode = 400;
      return res.end("File not found");
    }

    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");

    const readStream = fs.createReadStream(filePath);

    readStream
      .pipe(upperCaseTransform)
      .pipe(res);

    readStream.on("error", () => {
      res.statusCode = 400;
      res.end("Error reading file");
    });

    return;
  }

  res.statusCode = 404;
  res.end("Not found");
});

const port = process.argv[2] || 3000;
server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});