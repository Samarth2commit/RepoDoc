import { expect, test } from "vitest";
import { parseComposePorts, ports } from "../../src/checks/ports.js";
import { fakeContext } from "../helpers.js";

const run = (files: Record<string, string>, busyPorts: number[] = []) =>
  ports.run(fakeContext({ files, busyPorts }));

test("passes when the ports are free", async () => {
  expect(await run({ ".env": "PORT=3000\nAPI_PORT=4000" })).toEqual({
    status: "pass",
    message: "Ports 3000, 4000 are free",
  });
});

test("warns with a fix when a port is busy", async () => {
  const result = await run({ ".env": "PORT=3000" }, [3000]);
  expect(result).toMatchObject({ status: "warn", message: "Port 3000 is already in use" });
  expect(result.fix).toBeTruthy();
});

test("uses .env instead of the example file", async () => {
  expect((await run({ ".env": "PORT=3001", ".env.example": "PORT=3000" }, [3000])).status).toBe("pass");
  expect((await run({ ".env.example": "PORT=3000" }, [3000])).status).toBe("warn");
});

test("skips service ports and invalid values", async () => {
  const env = "DB_PORT=5432\nREDIS_PORT=6379\nPORT=abc\nWEB_PORT=99999\nSUPPORT=1";
  expect((await run({ ".env": env }, [5432, 6379])).status).toBe("skip");
});

test("reads simple Compose ports only", () => {
  const compose = `
services:
  web:
    ports:
      - "8080:80"
      # - "1111:80"
      - 8443:443/tcp
      - "\${PORT:-3000}:3000"
      - "127.0.0.1:9000:9000"
      - "5000-5005:5000-5005"
      - "53:53/udp"
    volumes:
      - "2222:2222"
  api:
    ports: ["7000:70", '7001:71']
`;
  expect(parseComposePorts(compose)).toEqual([8080, 8443, 7000, 7001]);
});
