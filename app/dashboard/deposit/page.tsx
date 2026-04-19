'use client'

import { useState } from 'react'
import { ADMIN_WALLETS } from '@/config/wallets'
import QRCode from 'qrcode.react'

const assets = [
  { symbol: 'BTC', name: 'Bitcoin', networks: ['Bitcoin Network'] },
  { symbol: 'ETH', name: 'Ethereum', networks: ['Ethereum (ERC-20)', 'Arbitrum', 'Optimism'] },
  { symbol: 'SOL', name: 'Solana', networks: ['Solana Mainnet'] },
  { symbol: 'USDT', name: 'Tether', networks: ['ERC-20', 'TRC-20', 'BEP-20'] },
  { symbol: 'USDC', name: 'USD Coin', networks: ['ERC-20', 'Solana', 'Polygon'] },
]

export default function DepositPage() {
  const [selectedAsset, setSelectedAsset] = useState('')
  const [selectedNetwork, setSelectedNetwork] = useState('')
  const [amount, setAmount] = useState('')
  const [depositCreated, setDepositCreated] = useState(false)
  const [depositId, setDepositId] = useState('')

  const asset = assets.find(a => a.symbol === selectedAsset)
  const address = selectedAsset ? ADMIN_WALLETS[selectedAsset as keyof typeof ADMIN_WALLETS] : ''

  const handleCreateDeposit = async () => {
    if (!selectedAsset || !selectedNetwork || !amount) return

    try {
      const response = await fetch('/api/deposits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          asset: selectedAsset,
          network: selectedNetwork,
          amount: parseFloat(amount)
        })
      })

      if (response.ok) {
        const data = await response.json()
        setDepositId(data.deposit.id)
        setDepositCreated(true)
      }
    } catch (error) {
      console.error('Failed to create deposit:', error)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(address)
  }

  if (depositCreated) {
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-[var(--text)] mb-8">Deposit Verification</h1>
        
        <div className="bg-[var(--surface)] rounded-lg p-6 mb-6">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-[var(--accent)] rounded-full flex items-center justify-center">
              <span className="text-white text-2xl">1</span>
            </div>
            <div className="w-16 h-1 bg-[var(--accent)] mx-2"></div>
            <div className="w-16 h-16 bg-[var(--surface2)] rounded-full flex items-center justify-center">
              <span className="text-[var(--muted)] text-2xl">2</span>
            </div>
            <div className="w-16 h-1 bg-[var(--surface2)] mx-2"></div>
            <div className="w-16 h-16 bg-[var(--surface2)] rounded-full flex items-center justify-center">
              <span className="text-[var(--muted)] text-2xl">3</span>
            </div>
            <div className="w-16 h-1 bg-[var(--surface2)] mx-2"></div>
            <div className="w-16 h-16 bg-[var(--surface2)] rounded-full flex items-center justify-center">
              <span className="text-[var(--muted)] text-2xl">4</span>
            </div>
          </div>
          <div className="text-center">
            <h2 className="text-xl font-bold text-[var(--text)] mb-2">Awaiting Transaction</h2>
            <p className="text-[var(--muted)]">Send {amount} {selectedAsset} to the address below</p>
          </div>
        </div>

        <div className="bg-[var(--surface)] rounded-lg p-6">
          <div className="text-center mb-4">
            <QRCode value={address} size={200} />
          </div>
          <div className="mb-4">
            <label className="block text-[var(--text)] mb-2">Deposit Address</label>
            <div className="flex">
              <input
                type="text"
                value={address}
                readOnly
                className="flex-1 p-2 bg-[var(--surface2)] border border-[var(--border)] rounded-l text-[var(--text)]"
              />
              <button
                onClick={copyToClipboard}
                className="px-4 py-2 bg-[var(--accent)] text-white rounded-r hover:bg-blue-600"
              >
                Copy
              </button>
            </div>
          </div>
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded p-4">
            <p className="text-yellow-400 text-sm">
              ⚠️ Send only {selectedAsset} to this address. Sending other assets may result in permanent loss.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-[var(--text)] mb-8">Deposit Crypto</h1>
      
      <div className="bg-[var(--surface)] rounded-lg p-6 space-y-6">
        <div>
          <label className="block text-[var(--text)] mb-2">Select Asset</label>
          <select
            value={selectedAsset}
            onChange={(e) => {
              setSelectedAsset(e.target.value)
              setSelectedNetwork('')
            }}
            className="w-full p-2 bg-[var(--surface2)] border border-[var(--border)] rounded text-[var(--text)]"
          >
            <option value="">Choose an asset</option>
            {assets.map((asset) => (
              <option key={asset.symbol} value={asset.symbol}>
                {asset.name} ({asset.symbol})
              </option>
            ))}
          </select>
        </div>

        {asset && (
          <div>
            <label className="block text-[var(--text)] mb-2">Select Network</label>
            <select
              value={selectedNetwork}
              onChange={(e) => setSelectedNetwork(e.target.value)}
              className="w-full p-2 bg-[var(--surface2)] border border-[var(--border)] rounded text-[var(--text)]"
            >
              <option value="">Choose a network</option>
              {asset.networks.map((network) => (
                <option key={network} value={network}>
                  {network}
                </option>
              ))}
            </select>
          </div>
        )}

        {selectedNetwork && (
          <div>
            <label className="block text-[var(--text)] mb-2">Amount</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              className="w-full p-2 bg-[var(--surface2)] border border-[var(--border)] rounded text-[var(--text)]"
            />
          </div>
        )}

        {amount && (
          <button
            onClick={handleCreateDeposit}
            className="w-full bg-[var(--accent)] text-white p-3 rounded hover:bg-blue-600"
          >
            Create Deposit Request
          </button>
        )}
      </div>
    </div>
  )
}