import mongoose from "mongoose";
import { Express } from "express";

export function Fullname(firstname: string, lastname: string) {
  console.log(firstname + lastname);
}

// function Hello(fname: string) {
//   return `Hello ${fname}`;
// }

// function HigherOrder() {
//   const fname = "Dire";

//   return Hello(fname);
// }

// console.log(HigherOrder());

function sayHi(greeting: string): (name: string) => string {
  return function (name: string): string {
    return `${greeting} ${name}`;
  };
}

function bello(chai: number): (ewe: number) => number {
  return function (ewe: number): any {
    return `Successful ${chai} ${ewe}`;
  };
}

console.log(sayHi("fom")("got"));

console.log(bello(2)(3));
