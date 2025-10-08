const cash = document.getElementById('cash');
const purchaseBtn = document.getElementById("purchase-btn");
const changeEl = document.getElementById('change-due');
const handle = document.getElementById('handle');
const ding = document.getElementById('ding-sound');

let price = 1.87;
let cid = [
  ['PENNY', 1.01],
  ['NICKEL', 2.05],
  ['DIME', 3.1],
  ['QUARTER', 4.25],
  ['ONE', 90],
  ['FIVE', 55],
  ['TEN', 20],
  ['TWENTY', 60],
  ['ONE HUNDRED', 100]
];

const DENOMINATIONS = [
  ["ONE HUNDRED", 100],
  ["TWENTY", 20],
  ["TEN", 10],
  ["FIVE", 5],
  ["ONE", 1],
  ["QUARTER", 0.25],
  ["DIME", 0.10],
  ["NICKEL", 0.05],
  ["PENNY", 0.01]
];

function checkCashRegister(price, cash, cid) {
  let changeDue = parseFloat((cash - price).toFixed(2));
  let totalCID = parseFloat(cid.reduce((sum, curr) => sum + curr[1], 0).toFixed(2));
  let changeArr = [];
  let reversedCID = cid.slice().reverse();

  for (let i = 0; i < DENOMINATIONS.length; i++) {
    const [name, value] = DENOMINATIONS[i];
    let cashInDrawer = reversedCID[i][1];
    let amountToReturn = 0;

    while (changeDue >= value && cashInDrawer >= value) {
      changeDue = parseFloat((changeDue - value).toFixed(2));
      cashInDrawer = parseFloat((cashInDrawer - value).toFixed(2));
      amountToReturn = parseFloat((amountToReturn + value).toFixed(2));
    }

    if (amountToReturn > 0) {
      changeArr.push([name, amountToReturn]);
    }
  }

  if (changeDue > 0) {
    return { status: "INSUFFICIENT_FUNDS", change: [] };
  }

  const totalChange = parseFloat(changeArr.reduce((sum, [, val]) => sum + val, 0).toFixed(2));

  if (totalChange === totalCID) {
    const sortedCid = DENOMINATIONS.map(denom => {
      const found = cid.find(c => c[0] === denom[0]);
      return [denom[0], found ? found[1] : 0];
    }).filter(([, amount]) => amount > 0);

    return {
      status: "CLOSED",
      change: sortedCid
    };
  }

  return { status: "OPEN", change: changeArr };
}

purchaseBtn.addEventListener('click', () => {
  handle.classList.add('active');
  setTimeout(() => handle.classList.remove('active'), 800);

  const value = cash.value.trim();
  const paid = Number(value);

  if (isNaN(paid)) {
    changeEl.textContent = "Please enter a valid number";
    return;
  }

  if (paid < price) {
    changeEl.textContent = "Customer does not have enough money to purchase the item";
    return;
  }

  if (paid === price) {
    changeEl.textContent = "No change due - customer paid with exact cash";
    return;
  }

  const result = checkCashRegister(price, paid, cid);
  ding.play();

  if (result.status === "INSUFFICIENT_FUNDS") {
    changeEl.textContent = "Status: INSUFFICIENT_FUNDS";
  } else if (result.status === "CLOSED") {
    const formatted = result.change.map(
      ([name, amt]) => `${name}: $${amt.toFixed(2)}`
    ).join(" ");
    changeEl.textContent = `Status: CLOSED ${formatted}`;
  } else if (result.status === "OPEN") {
    const formatted = result.change.map(
      ([name, amt]) => `${name}: $${amt.toFixed(2)}`
    ).join(" ");
    changeEl.textContent = `Status: OPEN ${formatted}`;
  }

  changeEl.style.animation = 'none';
  setTimeout(() => {
    changeEl.style.animation = 'glow 2s infinite';
  }, 50);
});