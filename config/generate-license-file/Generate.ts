/*
 * The MIT License
 *
 * Copyright 2026 Crow281.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */
import { glob } from "fs/promises";
import { generateLicenseFile } from "generate-license-file";
import { dirname, join } from "path";

/**
 * The overall logic of the script.
 *
 * This script will scan every sub-package in the monorepo and
 * generate a third party licenses file for each of them
 * by scanning their package.json to help with fulfilling
 * license obligations.
 * @returns
 * Promise representing the operation.
 */
async function run(): Promise<void> {
    //Get list of package file paths in the monorepo.
    const packageFilePaths: NodeJS.AsyncIterator<string> = glob(
        "packages/*/package.json",
    );

    //Stores list of promises we need to wait on.
    const promises: Promise<void>[] = [];

    //Iterate each of the packages.
    for await (const packageFilePath of packageFilePaths) {
        //Get the folder of the package path.
        const packageDirectoryPath: string = dirname(packageFilePath);

        //Figure out what to output to.
        const outputFilePath: string = join(
            packageDirectoryPath,
            "THIRD-PARTY-LICENSES",
        );

        //Start generating the license notification file.
        const promise: Promise<void> = generateLicenseFile(
            packageFilePath,
            outputFilePath,
        );

        //Save to list of promises we need to wait on.
        promises.push(promise);
    }

    //Operation is complete when all sub-promises are complete.
    await Promise.all(promises);
}

//Catch anything that goes wrong.
try {
    //Run the script.
    await run();

    //If anything goes wrong.
} catch (error) {
    //Report it to the console.
    console.error(error);
}
