const oderController = require('../controllers/orderController');

const sendEmail = require('../utils/sendEmail');


const createOrder = async (req, res) => {
    try {
        const { userId, products, totalAmount, shippingAddress, paymentId } = req.body;
        if (!userId || !products.length === 0 || !totalAmount || !shippingAddress || !paymentId) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        else {
            const order = new Order({
                user: req.user._id,
                products,
            totalAmount,
            shippingAddress,
            paymentId,
            });
            await order.save();

            const message = `Your order has been created successfully. Order ID: ${order._id}. Total Amount: ${totalAmount}. Thank you for shopping with us!`;
            await sendEmail(req.user.email, 'Order Created', message);
            res.status(201).json({ message: 'Order created successfully', order });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};


const myOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).populate('products.productId', 'name price');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders', error });
    }
};


const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('userId', 'name');
        res.json(orders);
    }
    catch(error) {
        res.status(500).json({message: 'Error fetching orders', error});
    }
};


const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);
        if (order) {
            order.status = status;
            await order.save();
            res.json({message: 'Order status updated', order});
        }
        else {
            res.status(404).json({message: 'Order not found'});
        }
    } catch (error) {
        res.status(500).json({message: 'Error updating order status', error});
    }
};

module.exports = {
    createOrder,
    myOrders,
    getOrders,
    updateOrderStatus,
};