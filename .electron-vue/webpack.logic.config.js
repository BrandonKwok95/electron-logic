'use strict'

process.env.BABEL_ENV = 'renderer'

const path = require('path')
const { dependencies } = require('../package.json')
const webpack = require('webpack')
const MinifyPlugin = require("babel-minify-webpack-plugin")
const CopyWebpackPlugin = require('copy-webpack-plugin')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const ESLintPlugin = require('eslint-webpack-plugin');

function generateHtmlPlugin(config) {
  Object.keys(config.entry).forEach((key) => {
    let plugin = new HtmlWebpackPlugin({
      filename: `${key}.html`,
      chunks: [key],
      template: path.resolve(__dirname, '../src/index.ejs'),
      templateParameters(compilation, assets, options) {
        return {
          compilation: compilation,
          webpack: compilation.getStats().toJson(),
          webpackConfig: compilation.options,
          htmlWebpackPlugin: {
            files: assets,
            options: options,
          },
          process,
        };
      },
      minify: {
        collapseWhitespace: true,
        removeAttributeQuotes: true,
        removeComments: true
      },
      nodeModules: path.resolve(__dirname, '../node_modules')
    })
    config.plugins.push(plugin)
  })
}

let logicConfig = {
  target: 'electron-renderer',
  devtool: '#cheap-module-eval-source-map',
  entry: {
    logic: path.join(__dirname, '../src/renderer/logic/main.ts')
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        use: 'babel-loader',
        exclude: /node_modules/
      },
      {
        test: /\.ts$/,
        exclude: /node_modules/,
        use: 'ts-loader'
      }
    ]
  },
  plugins: [
    new webpack.NoEmitOnErrorsPlugin(),
    new ESLintPlugin({
      extensions: ['js', 'ts'],
    })
  ],
  output: {
    filename: '[name].js',
    path: path.join(__dirname, '../dist/electron')
  },
  resolve: {
    alias: {},
    extensions: ['.ts', '.js']
  },
}

generateHtmlPlugin(logicConfig)

if (process.env.NODE_ENV !== 'production') {
  logicConfig.plugins.push(
    new webpack.HotModuleReplacementPlugin(),
    new webpack.DefinePlugin({
      '__static': JSON.stringify(path.join(__dirname, '../static').replace(/\\/g, '\\\\')),
      'process.env.NODE_ENV': JSON.stringify('development')
    })
  )
}

if (process.env.NODE_ENV === 'production') {
  logicConfig.devtool = ''

  logicConfig.plugins.push(
    new MinifyPlugin(),
    new CopyWebpackPlugin([
      {
        from: path.join(__dirname, '../static'),
        to: path.join(__dirname, '../dist/electron/static'),
        ignore: ['.*']
      }
    ]),
    new webpack.DefinePlugin({
      'process.env.NODE_ENV': '"production"'
    }),
    new webpack.LoaderOptionsPlugin({
      minimize: true
    })
  )
}

module.exports = logicConfig
