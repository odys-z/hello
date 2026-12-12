const path = require("path");

module.exports = {
  mode: "production",
  entry: "./src/resource-directory.ts",
  output: {
    filename: "resource-directory.min.js",
    path: path.resolve(__dirname, "dist"),
    library: {
      name: "ResourceDirectory",
      type: "umd",
      export: "ResourceDirectory",
    },
    globalObject: "this",
  },
  target: ["web", "es5"],
  resolve: {
    extensions: [".ts", ".js"],
  },
  module: {
    rules: [
      {
        test: /\.[jt]s$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
          options: {
            presets: [
              [
                "@babel/preset-env",
                {
                  targets: {
                    ie: "9",
                    ios: "6",
                  },
                  forceAllTransforms: true,
                  modules: false,
                },
              ],
              "@babel/preset-typescript",
            ],
          },
        },
      },
    ],
  },
  optimization: {
    minimize: true,
  },
};
