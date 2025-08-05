import React, { useState } from "react";
import { getContract } from "../utils/contractUtils";

// Exported for optional use in utils/tokenTransfer.js
export const handleFreeze = async (address) => {
  const contract = await getContract();
  const tx = await contract.freeze(address);
  await tx.wait();
  alert(`${address} has been frozen`);
};

const EnforcementPanel = () => {
  const [wallet, setWallet] = useState("");
  const [reason, setReason] = useState("");

  const handleUnfreeze = async () => {
    const contract = await getContract();
    const tx = await contract.unfreeze(wallet);
    await tx.wait();
    alert(`${wallet} has been unfrozen`);
  };

  const handleReport = async () => {
    const contract = await getContract();
    const tx = await contract.report(wallet, reason || "Suspicious activity");
    await tx.wait();
    alert(`Reported ${wallet} for: ${reason}`);
  };

  // Optional: Simulate token transfer + freeze trigger
  const handleTransfer = async () => {
    const res = await fetch("/api/token/transfer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "0x000000000000000000000000000000000000dEaD",
        to: wallet,
        amount: 100,
      }),
    });

    const data = await res.json();
    if (data.shouldFreeze) {
      await handleFreeze(wallet);
    } else {
      alert(`Transfer to ${wallet} completed.`);
    }
  };

  return (
    <div className="p-4 border rounded shadow-lg max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Enforcement Panel</h2>
      <input
        type="text"
        placeholder="Wallet address"
        value={wallet}
        onChange={(e) => setWallet(e.target.value)}
        className="border p-2 w-full mb-2"
      />
      <input
        type="text"
        placeholder="Reason for report (optional)"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        className="border p-2 w-full mb-4"
      />

      <div className="flex flex-wrap gap-2">
        <button onClick={() => handleFreeze(wallet)} className="bg-red-500 text-white px-4 py-2 rounded">
          Freeze
        </button>
        <button onClick={handleUnfreeze} className="bg-green-500 text-white px-4 py-2 rounded">
          Unfreeze
        </button>
        <button onClick={handleReport} className="bg-yellow-500 text-black px-4 py-2 rounded">
          Report
        </button>
        <button onClick={handleTransfer} className="bg-blue-500 text-white px-4 py-2 rounded">
          Simulate Transfer + Enforce
        </button>
      </div>
    </div>
  );
};

export default EnforcementPanel;
