class Node {
    constructor(item, priority, index) {
        this.item = item;
        this.priority = priority;
        this.index = index; 
    }
}

class BiDirectionalPriorityQueue {
    constructor() {
        this.minHeap = []; 
        this.maxHeap = []; 
        this.deque = []; 
        this.counter = 0; 
        this.size = 0; 
    }

    #swap(array, i, j) {
        [array[i], array[j]] = [array[j], array[i]];
    }

    #minHeapifyUp(index) {
        let current = index;
        while (current > 0) {
            const parent = Math.floor((current - 1) / 2);
            if (this.minHeap[current].priority >= this.minHeap[parent].priority) break;
            this.#swap(this.minHeap, current, parent);
            current = parent;
        }
    }

    #minHeapifyDown(index) {
        let current = index;
        const length = this.minHeap.length;
        while (true) {
            const left = 2 * current + 1;
            const right = 2 * current + 2;
            let smallest = current;

            if (left < length && this.minHeap[left].priority < this.minHeap[smallest].priority) {
                smallest = left;
            }
            if (right < length && this.minHeap[right].priority < this.minHeap[smallest].priority) {
                smallest = right;
            }
            if (smallest === current) break;
            this.#swap(this.minHeap, current, smallest);
            current = smallest;
        }
    }

    #maxHeapifyUp(index) {
        let current = index;
        while (current > 0) {
            const parent = Math.floor((current - 1) / 2);
            if (this.maxHeap[current].priority <= this.maxHeap[parent].priority) break;
            this.#swap(this.maxHeap, current, parent);
            current = parent;
        }
    }

    #maxHeapifyDown(index) {
        let current = index;
        const length = this.maxHeap.length;
        while (true) {
            const left = 2 * current + 1;
            const right = 2 * current + 2;
            let largest = current;

            if (left < length && this.maxHeap[left].priority > this.maxHeap[largest].priority) {
                largest = left;
            }
            if (right < length && this.maxHeap[right].priority > this.maxHeap[largest].priority) {
                largest = right;
            }
            if (largest === current) break;
            this.#swap(this.maxHeap, current, largest);
            current = largest;
        }
    }

    enqueue(item, priority) {
        if (typeof priority !== 'number') {
            throw new Error('priority must be a number');
        }

        const node = new Node(item, priority, this.counter++);

        this.minHeap.push(node);
        this.#minHeapifyUp(this.minHeap.length - 1);

        this.maxHeap.push(new Node(item, -priority, node.index));
        this.#maxHeapifyUp(this.maxHeap.length - 1);

        this.deque.push(node);
        this.size++;
    }

    peekHighest() {
        if (this.size === 0) return null;
        return this.maxHeap[0].item;
    }

    peekLowest() {
        if (this.size === 0) return null;
        return this.minHeap[0].item;
    }

    peekOldest() {
        if (this.size === 0) return null;
        return this.deque[0].item;
    }

    peekNewest() {
        if (this.size === 0) return null;
        return this.deque[this.deque.length - 1].item;
    }

    dequeueHighest() {
        if (this.size === 0) return null;

        const result = this.maxHeap[0].item;
        const index = this.maxHeap[0].index;

        this.maxHeap[0] = this.maxHeap[this.maxHeap.length - 1];
        this.maxHeap.pop();
        if (this.maxHeap.length > 0) {
            this.#maxHeapifyDown(0);
        }

        for (let i = 0; i < this.minHeap.length; i++) {
            if (this.minHeap[i].index === index) {
                this.minHeap[i] = this.minHeap[this.minHeap.length - 1];
                this.minHeap.pop();
                if (i < this.minHeap.length) {
                    this.#minHeapifyDown(i);
                }
                break;
            }
        }

        for (let i = 0; i < this.deque.length; i++) {
            if (this.deque[i].index === index) {
                this.deque.splice(i, 1);
                break;
            }
        }

        this.size--;
        return result;
    }

    dequeueLowest() {
        if (this.size === 0) return null;

        const result = this.minHeap[0].item;
        const index = this.minHeap[0].index;


        this.minHeap[0] = this.minHeap[this.minHeap.length - 1];
        this.minHeap.pop();
        if (this.minHeap.length > 0) {
            this.#minHeapifyDown(0);
        }


        for (let i = 0; i < this.maxHeap.length; i++) {
            if (this.maxHeap[i].index === index) {
                this.maxHeap[i] = this.maxHeap[this.maxHeap.length - 1];
                this.maxHeap.pop();
                if (i < this.maxHeap.length) {
                    this.#maxHeapifyDown(i);
                }
                break;
            }
        }

        for (let i = 0; i < this.deque.length; i++) {
            if (this.deque[i].index === index) {
                this.deque.splice(i, 1);
                break;
            }
        }

        this.size--;
        return result;
    }

    dequeueOldest() {
        if (this.size === 0) return null;

        const result = this.deque[0].item;
        const index = this.deque[0].index;
        this.deque.shift();

        for (let i = 0; i < this.minHeap.length; i++) {
            if (this.minHeap[i].index === index) {
                this.minHeap[i] = this.minHeap[this.minHeap.length - 1];
                this.minHeap.pop();
                if (i < this.minHeap.length) {
                    this.#minHeapifyDown(i);
                }
                break;
            }
        }

        for (let i = 0; i < this.maxHeap.length; i++) {
            if (this.maxHeap[i].index === index) {
                this.maxHeap[i] = this.maxHeap[this.maxHeap.length - 1];
                this.maxHeap.pop();
                if (i < this.maxHeap.length) {
                    this.#maxHeapifyDown(i);
                }
                break;
            }
        }

        this.size--;
        return result;
    }

    dequeueNewest() {
        if (this.size === 0) return null;

        const result = this.deque[this.deque.length - 1].item;
        const index = this.deque[this.deque.length - 1].index;
        this.deque.pop();

        for (let i = 0; i < this.minHeap.length; i++) {
            if (this.minHeap[i].index === index) {
                this.minHeap[i] = this.minHeap[this.minHeap.length - 1];
                this.minHeap.pop();
                if (i < this.minHeap.length) {
                    this.#minHeapifyDown(i);
                }
                break;
            }
        }

        for (let i = 0; i < this.maxHeap.length; i++) {
            if (this.maxHeap[i].index === index) {
                this.maxHeap[i] = this.maxHeap[this.maxHeap.length - 1];
                this.maxHeap.pop();
                if (i < this.maxHeap.length) {
                    this.#maxHeapifyDown(i);
                }
                break;
            }
        }

        this.size--;
        return result;
    }

    getSize() {
        return this.size;
    }
}