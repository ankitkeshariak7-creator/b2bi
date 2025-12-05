const express = require('express');
const bodyParser = require('body-parser');
const cors = require("cors");
//const { Provider } = require('oidc-provider');
const { authenticate, findUserByUsername } = require('./users');

const ISSUER = 'http://localhost:3020';

const app = express();

app.use(
    cors({
      origin: "*", // Adjust to match your frontend URL
      credentials: true,
      allowedHeaders: ["Authorization", "Content-Type"],
      methods: ["GET", "POST", "PUT", "DELETE"],
    })
  );

app.use(bodyParser.urlencoded({ extended: true }));

// OIDC Configuration
const configuration = {
  clients: [
    {
      client_id: 'mock-client',
      client_secret: 'mock-secret',
      redirect_uris: ['http://localhost:3010/sample-app'],
      response_types: ['code'],
      grant_types: ['authorization_code', 'refresh_token'],
      //token_endpoint_auth_method: 'client_secret_post',
      token_endpoint_auth_method: 'none', // public client (no secret)
      require_pkce: true, // force PKCE for this client
    }
  ],
  claims: {
    openid: ['sub'],
    profile: ['username', 'email']
  },
  findAccount: async (_, id) => {
    try {
      // Ensure you return the correct accountId and claims
      const user = await findUserByUsername(id);
      if (!user) return undefined;
      return {
        accountId: user.id, // Ensure this matches with the accountId used in login
        claims: async () => ({
          sub: user.id,
          username: user.username,
          email: user.email
        })
      };
    } catch (error) {
      console.error(`🔴 ERROR: findAccount failed: ${error.message}`, error);
      throw error;
    }
  }
  /*interactions: {
    url(ctx, interaction) {
      return `/interaction/${interaction.uid}`;
    },
    async login(ctx) {
      const { username, password } = ctx.request.body;
      const user = await authenticate(username, password);
      if (!user) {
        return ctx.throw(401, 'Invalid credentials');
      }
      return { login: { accountId: user.id } };
    }
  }*/
};

// Initialize OIDC provider

const setupOidc = async () => {
  const { Provider } = await import('oidc-provider'); // Use dynamic import
  const oidc = new Provider(ISSUER, configuration);
  oidc.on('server_error', (ctx, error) => {
    console.error(`🔥 OIDC Internal Server Error: ${error.message}`, error);
  });
  app.use('/oidc', oidc.callback());
};

setupOidc();

app.listen(3020, () => console.log('✅ OIDC Provider running on http://localhost:3020'));
