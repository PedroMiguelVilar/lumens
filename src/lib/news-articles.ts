export type NewsArticle = {
  id: string;
  title: string;
  description: string;
  category: "ANALYSIS" | "MARKET_DATA" | "REGULATORY" | "OP-ED";
  timeAgo: string;
  readTime: string;
  image?: string;
};

export const newsArticlesByAsset: Record<string, NewsArticle[]> = {
  BTC: [
    {
      id: "btc-1",
      title: "Bitcoin ETF Inflows Surge to Record Highs as Institutional Interest Peaks",
      description:
        "Major institutional investors continue flooding bitcoin through spot ETF channels, signaling sustained demand from traditional finance.",
      category: "ANALYSIS",
      timeAgo: "2h ago",
      readTime: "4 min read",
      image: "https://images.unsplash.com/photo-1518611505868-d2b4fd36970a?w=400&h=300&fit=crop",
    },
    {
      id: "btc-2",
      title: "On-Chain Activity Suggests Massive Wallet Realignment Before Halving",
      description:
        "Recent data from glassnode suggests that long-term holders are starting to more significant positions.",
      category: "MARKET_DATA",
      timeAgo: "4h ago",
      readTime: "6 min read",
      image: "https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=400&h=300&fit=crop",
    },
    {
      id: "btc-3",
      title: "Why Bitcoin's Lightning Network is Critical for Global Micro-Payments",
      description:
        "As El Salvador continues its Bitcoin integration, the Lightning Network becomes increasingly vital for day-to-day transactions.",
      category: "OP-ED",
      timeAgo: "8h ago",
      readTime: "10 min read",
      image: "https://images.unsplash.com/photo-1640161704729-cbe966a08476?w=400&h=300&fit=crop",
    },
  ],
  ETH: [
    {
      id: "eth-1",
      title: "Ethereum Dencun Upgrade Reduces Transaction Costs by 90% for Layer 2s",
      description:
        "The highly anticipated Dencun upgrade has gone live, dramatically improving scalability and reducing fees across Ethereum Layer 2 solutions.",
      category: "MARKET_DATA",
      timeAgo: "1h ago",
      readTime: "5 min read",
      image: "https://images.unsplash.com/photo-1622630998477-20aa696ecb05?w=400&h=300&fit=crop",
    },
    {
      id: "eth-2",
      title: "Major DeFi Protocol Moves Treasury to Ethereum as Trust in Network Strengthens",
      description:
        "Following the Shanghai upgrade, major DeFi protocols are increasing their exposure to Ethereum, citing network security improvements.",
      category: "ANALYSIS",
      timeAgo: "3h ago",
      readTime: "7 min read",
      image: "https://images.unsplash.com/photo-1621504450181-5d356f61d307?w=400&h=300&fit=crop",
    },
    {
      id: "eth-3",
      title: "Staking Rewards Hit All-Time High Amid Network Participation Surge",
      description:
        "Ethereum staking has become increasingly attractive with rewards reaching levels not seen since the network's transition to proof-of-stake.",
      category: "MARKET_DATA",
      timeAgo: "5h ago",
      readTime: "4 min read",
      image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400&h=300&fit=crop",
    },
  ],
  NVDA: [
    {
      id: "nvda-1",
      title: "NVIDIA Launches Next-Gen AI Chips Faster Than Expected, Crushes Earnings",
      description:
        "The company reported record-breaking earnings driven by unprecedented demand for AI computing infrastructure from tech giants.",
      category: "ANALYSIS",
      timeAgo: "6h ago",
      readTime: "8 min read",
      image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=300&fit=crop",
    },
    {
      id: "nvda-2",
      title: "Global Chip Shortage Easing as NVIDIA Ramps Up Production Capacity",
      description:
        "Industry observers report that supply chain constraints have significantly eased, allowing NVIDIA to meet surging demand.",
      category: "MARKET_DATA",
      timeAgo: "1d ago",
      readTime: "5 min read",
      image: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=400&h=300&fit=crop",
    },
    {
      id: "nvda-3",
      title: "Intel's New Competitor Challenges NVIDIA's Market Dominance in AI Sector",
      description:
        "While Intel's new offering is impressive, analysts suggest NVIDIA's moat remains strong due to software ecosystem advantages.",
      category: "OP-ED",
      timeAgo: "2d ago",
      readTime: "9 min read",
      image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&h=300&fit=crop",
    },
  ],
  TSLA: [
    {
      id: "tsla-1",
      title: "Tesla Achieves Record EV Deliveries Despite Supply Chain Headwinds",
      description:
        "The company exceeded quarterly delivery targets, delivering 1.8 million vehicles globally and setting new production records.",
      category: "ANALYSIS",
      timeAgo: "1h ago",
      readTime: "6 min read",
      image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400&h=300&fit=crop",
    },
    {
      id: "tsla-2",
      title: "Cybertruck Production Ramp Accelerates as Factory Efficiency Improves",
      description:
        "New data suggests Tesla's manufacturing efficiency has improved significantly with full-scale Cybertruck production now underway.",
      category: "MARKET_DATA",
      timeAgo: "3h ago",
      readTime: "5 min read",
      image: "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=400&h=300&fit=crop",
    },
    {
      id: "tsla-3",
      title: "New Tesla Battery Technology Could Double Range While Cutting Costs in Half",
      description:
        "Internal sources indicate breakthrough in battery chemistry that could redefine the economics of EV production.",
      category: "OP-ED",
      timeAgo: "1d ago",
      readTime: "7 min read",
      image: "https://images.unsplash.com/photo-1593941707882-a56bbc8df8af?w=400&h=300&fit=crop",
    },
  ],
  AAPL: [
    {
      id: "aapl-1",
      title: "Apple AI Features Drive iPhone 16 Sales Beyond Expectations",
      description:
        "Apple's new on-device AI capabilities have resonated strongly with consumers, driving record pre-orders for the latest iPhone generation.",
      category: "MARKET_DATA",
      timeAgo: "2h ago",
      readTime: "5 min read",
      image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop",
    },
    {
      id: "aapl-2",
      title: "Services Revenue Hits New Milestone as Subscriptions Grow Exponentially",
      description:
        "Apple's high-margin services division continues to expand, now accounting for nearly 30% of total company revenue.",
      category: "ANALYSIS",
      timeAgo: "4h ago",
      readTime: "6 min read",
      image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=300&fit=crop",
    },
  ],
  MSFT: [
    {
      id: "msft-1",
      title: "Microsoft Cloud Growth Accelerates on Back of Enterprise AI Adoption",
      description:
        "Azure continues to capture market share as enterprises rapidly adopt AI solutions integrated into Microsoft's cloud platform.",
      category: "ANALYSIS",
      timeAgo: "1h ago",
      readTime: "7 min read",
      image: "https://images.unsplash.com/photo-1633419461186-7d40a38105ec?w=400&h=300&fit=crop",
    },
    {
      id: "msft-2",
      title: "Copilot Integration Drives Office 365 Adoption to New Heights",
      description:
        "Microsoft's AI assistant integration across Office products is driving unprecedented growth in enterprise licensing.",
      category: "MARKET_DATA",
      timeAgo: "5h ago",
      readTime: "5 min read",
      image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=400&h=300&fit=crop",
    },
  ],
  SOL: [
    {
      id: "sol-1",
      title: "Solana Network Achieves 400,000 TPS Milestone with Latest Upgrade",
      description:
        "The high-speed blockchain reached new throughput records, solidifying its position as one of the fastest networks.",
      category: "MARKET_DATA",
      timeAgo: "3h ago",
      readTime: "4 min read",
      image: "https://images.unsplash.com/photo-1639152201720-5e536d254d81?w=400&h=300&fit=crop",
    },
    {
      id: "sol-2",
      title: "Major Gaming Platform Launches on Solana, Betting on Speed and Low Costs",
      description:
        "A top gaming studio is building exclusively on Solana, citing superior performance and cost-effectiveness compared to competitors.",
      category: "ANALYSIS",
      timeAgo: "1d ago",
      readTime: "6 min read",
      image: "https://images.unsplash.com/photo-1642104704074-907c0698cbd9?w=400&h=300&fit=crop",
    },
  ],
};

export function getAssetNews(ticker: string): NewsArticle[] {
  return newsArticlesByAsset[ticker] ?? [];
}

export function getCategoryColor(category: NewsArticle["category"]): string {
  const colors: Record<NewsArticle["category"], string> = {
    ANALYSIS: "text-[#6dff9e]",
    MARKET_DATA: "text-[#72b3ff]",
    REGULATORY: "text-[#ffa366]",
    "OP-ED": "text-[#ffcc66]",
  };
  return colors[category];
}

export function getCategoryBgColor(category: NewsArticle["category"]): string {
  const colors: Record<NewsArticle["category"], string> = {
    ANALYSIS: "bg-[#0d2e1a]",
    MARKET_DATA: "bg-[#0d1f33]",
    REGULATORY: "bg-[#331a0d]",
    "OP-ED": "bg-[#332d0d]",
  };
  return colors[category];
}
