const http = require("http");
const fs = require("fs");
const url = require("url");
const path = require("path");

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);

  if (req.method === "GET" && parsedUrl.pathname === "/missing-file") {
    const fileName = parsedUrl.query.fileName;

    if (!fileName) {
      res.statusCode = 400;
      return res.end("Missing fileName");
    }

    const filePath = path.join(process.cwd(), fileName);
    const stream = fs.createReadStream(filePath);

    stream.on("error", () => {
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
      }
      res.end("Internal Server Error");
    });

    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");

    stream.pipe(res);

    return;
  }

  res.statusCode = 404;
  res.end("Not found");
});

const port = process.argv[2] || 3000;
server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});