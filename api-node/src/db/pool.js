const { Pool } = require('pg');
const config = require('../config');

// TODO C7 (carry-over): verify the RDS certificate instead of rejectUnauthorized: false
//
// WHAT: TLS does two jobs. It ENCRYPTS the connection, and the certificate
//   PROVES you're talking to your real database. rejectUnauthorized: false
//   keeps the first and throws away the second: any certificate is accepted.
// WHY: Without verification, anyone who can sit between the app and the
//   database (a compromised network hop, DNS spoofing) can pretend to be the
//   database and read every query and the password.
// STEPS
//   1. Download AWS's RDS CA bundle, global-bundle.pem (search "RDS SSL/TLS
//      certificate bundle" in the AWS docs), and bake it into the image, e.g.
//      at /app/certs/global-bundle.pem. Set DB_CA_PATH to that path.
//   2. Import fs at the top: const fs = require('node:fs');
//   3. When config.dbSsl is true, add this to the Pool options:
//        ssl: { ca: fs.readFileSync(config.dbCaPath, 'utf8'), rejectUnauthorized: true }
//      Leave ssl off locally; the Docker Postgres has no certificate.
//   4. Gotcha: don't also put ?sslmode=... in DATABASE_URL. pg reads the URL's
//      SSL settings and they can override the `ssl` object you pass.
//   5. CHECK on AWS (run through the app or psql):
//        SELECT ssl, version FROM pg_stat_ssl WHERE pid = pg_backend_pid();
//
// INTERVIEW Q: What's the difference between encryption and authentication in TLS?
// A: Encryption stops eavesdropping. Authentication (checking the server's
//    certificate is signed by a CA you trust and matches the hostname) stops
//    impersonation. Encryption without authentication still allows a
//    man-in-the-middle, because you could be encrypting straight to the attacker.

const pool = new Pool({ connectionString: config.databaseUrl, max: 10 });

module.exports = { pool };
