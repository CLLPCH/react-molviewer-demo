const path = require('path');
const Dotenv = require('dotenv-webpack');
const TerserPlugin = require('terser-webpack-plugin');
const axios = require('axios');

module.exports = {
  mode: 'development',
  devtool: 'inline-source-map',
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    publicPath: '/',
    filename: 'bundle.js',
    clean: true,
    libraryTarget: 'umd',
    globalObject: 'this', // Define the global object to 'this'
  },
  optimization: { minimize: true, minimizer: [new TerserPlugin()] },
  resolve: { extensions: ['.js', '.jsx'] },
  module: {
    rules: [
      { test: /\.(png|svg|jpg|jpeg|gif)$/i, type: 'asset/resource' },
      {
        test: /\.(js|jsx)$/,
        exclude: /(node_modules|bower_components)/,
        loader: 'babel-loader',
        options: { presets: ['@babel/preset-env', '@babel/preset-react'] },
      },
      {
        test: /\.(scss|css)$/i,
        use: [
          // Creates `style` nodes from JS strings
          'style-loader',
          // Translates CSS into CommonJS
          'css-loader',
          'postcss-loader',
          // Compiles Sass to CSS
          'sass-loader',
        ],
      },
    ],
  },
  plugins: [new Dotenv()],
  devServer: {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
    historyApiFallback: true,
    static: { directory: path.join(__dirname, 'public/') },
    port: 8080,
    devMiddleware: { publicPath: 'http://localhost:3000/' },
    open: true,
    hot: 'only',
    setupMiddlewares: (middlewares, devServer) => {
      if (!devServer) {
        throw new Error('webpack-dev-server is not defined');
      }

      // Custom axios-based proxy middleware
      devServer.app.get('/api/chemotion/*', async (req, res) => {
        const targetPath = req.path.replace('/api/chemotion', '/api/v1/public');
        const targetUrl = `https://www.chemotion-repository.net${targetPath}${req.url.includes('?') ? req.url.substring(req.url.indexOf('?')) : ''}`;

        console.log('[Proxy] Request:', req.method, req.url, '->', targetUrl);

        try {
          const response = await axios({
            method: req.method,
            url: targetUrl,
            headers: {
              'Accept': 'application/json',
              'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
            },
            timeout: 120000, // 2 minutes
            responseType: 'json',
            // Force IPv4 to avoid connection issues
            family: 4,
            // Better connection handling
            maxRedirects: 5,
            validateStatus: (status) => status < 500,
          });

          console.log('[Proxy] Response:', response.status, req.url);
          res.status(response.status).json(response.data);
        } catch (error) {
          console.error('[Proxy] Error:', error.code, error.message);
          res.status(500).json({
            error: 'Proxy error',
            message: error.message,
            code: error.code
          });
        }
      });

      return middlewares;
    },
  },
};
