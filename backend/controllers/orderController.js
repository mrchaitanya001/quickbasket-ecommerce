const Order = require('../model/Order');
const orderController = require('../controllers/orderController');

const sendEmail = require('../utils/sendEmail');

//Create New Order
const createOrder = async (req, res) => {
    try {
        const { items, totalAmount, totalPrice, address, paymentId } = req.body;
        const finalTotal = totalPrice ?? totalAmount;

        if (!req.user?._id || !Array.isArray(items) || items.length === 0 || !finalTotal || !address) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const hasValidAddress = address &&
            typeof address === 'object' &&
            address.fullName &&
            address.street &&
            address.city &&
            address.postalCode &&
            address.country;

        if (!hasValidAddress) {
            return res.status(400).json({ message: 'A complete shipping address is required' });
        }

        const order = new Order({
            user: req.user._id,
            items,
            totalPrice: finalTotal,
            address,
            paymentId,
        });

        await order.save();

        const message = `Your order has been created successfully. Order ID: ${order._id}, Total Amount: ${finalTotal}, Shipping Address: ${address.fullName}, ${address.city}. Thank you for shopping with us!`;

        try {
            await sendEmail(req.user.email, 'Order Created', message);
        } catch (emailError) {
            console.error('Email sending failed:', emailError);
        }

        res.status(201).json({ message: 'Order created successfully', order });
    } catch (error) {
        console.error('Order creation failed:', error);
        res.status(500).json({ message: 'Server error', error: error.message || error });
    }
};

//My Orders
const myOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).populate('items.productId', 'name price');
        res.json(orders);
    } catch (error) {
        res.status(502).json({ message: 'Error fetching orders', error });
    }
};

// Get Orders
const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('user', 'id name');
        res.json(orders);
    }
    catch(error) {
        res.status(503).json({message: 'Error fetching orders', error});
    }
};

// Update Status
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
        res.status(504).json({message: 'Error updating order status', error});
    }
};

module.exports = {
    createOrder,
    myOrders,
    getOrders,
    updateOrderStatus,
};