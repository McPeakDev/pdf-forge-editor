/** Pre-built HTML presets taken directly from the pdf-forge template library. */

export function invoicePreset(): string {
  return `<div class="p-6">
    <h1 class="text-3xl font-bold mb-4" style="color: #1a365d">Invoice #2024-001</h1>

    <div class="flex justify-between mb-6">
        <div>
            <p class="font-bold">From:</p>
            <p>Acme Corp</p>
            <p>123 Business St</p>
            <p>New York, NY 10001</p>
        </div>
        <div>
            <p class="font-bold">To:</p>
            <p>Client Inc</p>
            <p>456 Client Ave</p>
            <p>Los Angeles, CA 90001</p>
        </div>
    </div>

    <table class="w-full mb-6">
        <tr>
            <th class="text-left p-2 bg-gray-200">Item</th>
            <th class="text-left p-2 bg-gray-200">Qty</th>
            <th class="text-left p-2 bg-gray-200">Price</th>
            <th class="text-left p-2 bg-gray-200">Total</th>
        </tr>
        <tr>
            <td class="p-2">Web Development</td>
            <td class="p-2">40</td>
            <td class="p-2">$150.00</td>
            <td class="p-2">$6,000.00</td>
        </tr>
        <tr>
            <td class="p-2">Design Services</td>
            <td class="p-2">20</td>
            <td class="p-2">$125.00</td>
            <td class="p-2">$2,500.00</td>
        </tr>
        <tr>
            <td class="p-2">Hosting (Annual)</td>
            <td class="p-2">1</td>
            <td class="p-2">$500.00</td>
            <td class="p-2">$500.00</td>
        </tr>
    </table>

    <div class="text-right">
        <p class="text-xl font-bold">Total: $9,000.00</p>
    </div>
</div>`;
}

export function reportPreset(): string {
  return `<div class="p-6">
    <h1 class="text-3xl font-bold mb-2">Quarterly Report</h1>
    <p class="text-gray-500 mb-6">Q4 2025 — <span class="font-bold">Confidential</span></p>

    <h2 class="text-2xl font-bold mb-2">Executive Summary</h2>
    <p class="mb-4">Revenue grew by <span class="font-bold text-green-500">23%</span> year-over-year, reaching a total of <span class="font-bold">$4.2M</span> for the quarter.</p>

    <h2 class="text-2xl font-bold mb-2">Key Highlights</h2>
    <ul class="mb-4">
        <li>Customer acquisition cost reduced by 15%</li>
        <li>Net promoter score improved to 72</li>
        <li>Three new enterprise partnerships signed</li>
        <li>Product reliability reached 99.97% uptime</li>
    </ul>

    <h2 class="text-2xl font-bold mb-2">Action Items</h2>
    <ol class="mb-4">
        <li>Expand sales team by Q1 2026</li>
        <li>Launch mobile application beta</li>
        <li>Complete SOC2 Type II certification</li>
    </ol>
</div>`;
}

export function styledPreset(): string {
  return `<div class="p-6">
    <div class="flex items-center mb-6">
        <div class="ml-4">
            <h1 class="text-2xl font-bold">Company Name</h1>
            <p class="text-gray-500 text-sm">Building the future</p>
        </div>
    </div>

    <h2 class="text-xl font-bold mb-2" style="color: #2b6cb0">Product Overview</h2>
    <p class="mb-4">Our <span class="font-bold">flagship product</span> combines <span class="italic">cutting-edge technology</span> with <span class="underline">user-friendly design</span>.</p>

    <h3 class="text-lg font-bold mb-2">Features</h3>
    <div class="flex gap-4 mb-4">
        <div class="flex-1 p-4 bg-gray-100">
            <p class="font-bold mb-1">Fast</p>
            <p class="text-sm">Sub-second response times</p>
        </div>
        <div class="flex-1 p-4 bg-gray-100">
            <p class="font-bold mb-1">Secure</p>
            <p class="text-sm">Enterprise-grade encryption</p>
        </div>
        <div class="flex-1 p-4 bg-gray-100">
            <p class="font-bold mb-1">Scalable</p>
            <p class="text-sm">Handles millions of requests</p>
        </div>
    </div>

    <h3 class="text-lg font-bold mb-2">Pricing</h3>
    <table class="w-full">
        <tr>
            <th class="p-2 bg-gray-200">Plan</th>
            <th class="p-2 bg-gray-200">Users</th>
            <th class="p-2 bg-gray-200">Price</th>
        </tr>
        <tr>
            <td class="p-2 font-bold">Starter</td>
            <td class="p-2">Up to 10</td>
            <td class="p-2">$29/mo</td>
        </tr>
        <tr>
            <td class="p-2 font-bold">Pro</td>
            <td class="p-2">Up to 100</td>
            <td class="p-2">$99/mo</td>
        </tr>
        <tr>
            <td class="p-2 font-bold">Enterprise</td>
            <td class="p-2">Unlimited</td>
            <td class="p-2">Contact us</td>
        </tr>
    </table>
</div>`;
}

export function blankPreset(): string {
  return `<div class="p-6">
    <h1 class="text-3xl font-bold mb-4">Untitled Document</h1>
    <p class="mb-4">Start writing your content here.</p>
</div>`;
}

export function allElementsPreset(): string {
  return `<div class="p-4">
    <h1 class="text-3xl font-bold">Heading 1</h1>
    <h2 class="text-2xl font-bold">Heading 2</h2>
    <h3 class="text-xl font-bold">Heading 3</h3>

    <p class="mb-4">This is a paragraph with <span class="font-bold">bold</span>, <span class="italic">italic</span>, and <span class="underline">underlined</span> text.</p>

    <ul class="mb-4">
        <li>Unordered item 1</li>
        <li>Unordered item 2</li>
        <li>Unordered item 3</li>
    </ul>

    <ol class="mb-4">
        <li>Ordered item 1</li>
        <li>Ordered item 2</li>
        <li>Ordered item 3</li>
    </ol>

    <table class="w-full mb-4">
        <tr>
            <th class="p-2 bg-gray-200">Header A</th>
            <th class="p-2 bg-gray-200">Header B</th>
        </tr>
        <tr>
            <td class="p-2">Cell A1</td>
            <td class="p-2">Cell B1</td>
        </tr>
        <tr>
            <td class="p-2">Cell A2</td>
            <td class="p-2">Cell B2</td>
        </tr>
    </table>
</div>`;
}
