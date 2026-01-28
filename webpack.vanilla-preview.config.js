const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
    entry: './preview/vanilla-preview.ts',
    output: {
        filename: 'vanilla-bundle.js',
        path: path.resolve(__dirname, 'dist-vanilla-preview'),
        clean: true
    },
    resolve: {
        extensions: ['.ts', '.js']
    },
    module: {
        rules: [
            {
                test: /\.ts$/,
                use: 'ts-loader',
                exclude: /node_modules/
            }
        ]
    },
    plugins: [
        new HtmlWebpackPlugin({
            template: './preview/vanilla-index.html',
            filename: 'index.html'
        })
    ],
    devServer: {
        static: {
            directory: path.join(__dirname, 'dist-vanilla-preview')
        },
        compress: true,
        port: 8081,
        hot: true,
        open: true
    },
    devtool: 'source-map'
};
