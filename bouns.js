const majorityEle = (nums) => {
  let candiate = null;
  let count = 0;
  for (let num of nums) {
    if (count === 0) {
      candiate = num;
      count = 1;
    } else if (num === candiate) {
      count++;
    } else {
      count--;
    }
  }
  return candiate;
};

console.log(majorityEle([3, 2, 3]));
console.log(majorityEle([2, 2, 1, 1, 1, 2]));
