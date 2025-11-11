// src/pages/AIDietPage.jsx
import React from "react";
import AIPlanGenerator from "../components/AIPlanGenerator";

/**
 * If your app already has a place where Dietplans.jsx computes BMI and conditions,
 * pass that computed profile as initialProfile prop here.
 *
 * Example usage: <AIDietPage initialProfile={computedProfile} />
 */
export default function AIDietPage({ initialProfile }) {
  return <AIPlanGenerator initialProfile={initialProfile} />;
}
