import { Router, type IRouter } from "express";
import healthRouter from "./health";
import identitiesRouter from "./identities";
import contactsRouter from "./contacts";
import conversationsRouter from "./conversations";
import messagesRouter from "./messages";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(identitiesRouter);
router.use(contactsRouter);
router.use(conversationsRouter);
router.use(messagesRouter);
router.use(statsRouter);

export default router;
