import React from "react";
import { Link } from "react-router-dom";

export const NotFound = () => (
  <div className="py-24 text-center">
    <h1 className="font-display text-4xl font-bold text-signal">404</h1>
    <p className="mt-2 text-mist">This page doesn't exist.</p>
    <Link to="/" className="mt-6 inline-block rounded-full bg-signal px-5 py-2 text-sm font-medium">Back home</Link>
  </div>
);
