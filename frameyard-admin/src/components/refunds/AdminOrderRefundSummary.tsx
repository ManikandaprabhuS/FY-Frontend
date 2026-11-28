import {Link} from 'react-router-dom';
import type {Order} from '../../types';
export default function AdminOrderRefundSummary({order}:{order:Order}){
 const requests=order.refundRequests??[];
 if(!requests.length&&!order.refundedAmount)return null;
 return <section className="my-4 rounded-xl border border-outline-variant p-4"><h3 className="font-bold">Refund request</h3><p>Refunded / initiated: ₹{Number(order.refundedAmount??0).toFixed(2)} · Completed: ₹{Number(order.completedReturnRefund??0).toFixed(2)}</p><p>Remaining refundable: ₹{Math.max(0,order.totalAmount-Number(order.refundedAmount??0)).toFixed(2)}</p>{requests.map(request=><p key={request.id}><Link className="inline-flex min-h-11 items-center font-bold underline" to={'/admin/refund-requests?request='+request.id}>{request.id} · {request.status.replaceAll('_',' ')}</Link></p>)}</section>;
}
