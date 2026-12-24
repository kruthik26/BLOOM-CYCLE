const PINCODE_PREFIX_CITIES: Record<string, { city: string; state: string }> = {
  '110': { city: 'New Delhi', state: 'Delhi' },
  '122': { city: 'Gurugram', state: 'Haryana' },
  '201': { city: 'Noida', state: 'Uttar Pradesh' },
  '226': { city: 'Lucknow', state: 'Uttar Pradesh' },
  '302': { city: 'Jaipur', state: 'Rajasthan' },
  '380': { city: 'Ahmedabad', state: 'Gujarat' },
  '395': { city: 'Surat', state: 'Gujarat' },
  '400': { city: 'Mumbai', state: 'Maharashtra' },
  '411': { city: 'Pune', state: 'Maharashtra' },
  '440': { city: 'Nagpur', state: 'Maharashtra' },
  '462': { city: 'Bhopal', state: 'Madhya Pradesh' },
  '500': { city: 'Hyderabad', state: 'Telangana' },
  '520': { city: 'Vijayawada', state: 'Andhra Pradesh' },
  '530': { city: 'Visakhapatnam', state: 'Andhra Pradesh' },
  '560': { city: 'Bengaluru', state: 'Karnataka' },
  '561': { city: 'Bengaluru Rural', state: 'Karnataka' },
  '562': { city: 'Bengaluru Rural', state: 'Karnataka' },
  '563': { city: 'Kolar', state: 'Karnataka' },
  '570': { city: 'Mysuru', state: 'Karnataka' },
  '571': { city: 'Mandya', state: 'Karnataka' },
  '572': { city: 'Tumakuru', state: 'Karnataka' },
  '573': { city: 'Hassan', state: 'Karnataka' },
  '574': { city: 'Dakshina Kannada', state: 'Karnataka' },
  '575': { city: 'Mangaluru', state: 'Karnataka' },
  '576': { city: 'Udupi', state: 'Karnataka' },
  '577': { city: 'Shivamogga', state: 'Karnataka' },
  '580': { city: 'Hubballi-Dharwad', state: 'Karnataka' },
  '581': { city: 'Uttara Kannada', state: 'Karnataka' },
  '583': { city: 'Ballari', state: 'Karnataka' },
  '585': { city: 'Kalaburagi', state: 'Karnataka' },
  '590': { city: 'Belagavi', state: 'Karnataka' },
  '600': { city: 'Chennai', state: 'Tamil Nadu' },
  '625': { city: 'Madurai', state: 'Tamil Nadu' },
  '641': { city: 'Coimbatore', state: 'Tamil Nadu' },
  '682': { city: 'Kochi', state: 'Kerala' },
  '695': { city: 'Thiruvananthapuram', state: 'Kerala' },
  '700': { city: 'Kolkata', state: 'West Bengal' },
  '751': { city: 'Bhubaneswar', state: 'Odisha' },
  '781': { city: 'Guwahati', state: 'Assam' },
  '800': { city: 'Patna', state: 'Bihar' },
};

function getStateByTwoDigits(prefix2: number): string {
  if (prefix2 === 11) return 'Delhi';
  if (prefix2 >= 12 && prefix2 <= 13) return 'Haryana';
  if (prefix2 >= 14 && prefix2 <= 16) return 'Punjab';
  if (prefix2 === 17) return 'Himachal Pradesh';
  if (prefix2 >= 18 && prefix2 <= 19) return 'Jammu & Kashmir';
  if (prefix2 >= 20 && prefix2 <= 28) return 'Uttar Pradesh';
  if (prefix2 >= 30 && prefix2 <= 34) return 'Rajasthan';
  if (prefix2 >= 36 && prefix2 <= 39) return 'Gujarat';
  if (prefix2 >= 40 && prefix2 <= 44) return 'Maharashtra';
  if (prefix2 >= 45 && prefix2 <= 48) return 'Madhya Pradesh';
  if (prefix2 === 49) return 'Chhattisgarh';
  if (prefix2 === 50) return 'Telangana';
  if (prefix2 >= 51 && prefix2 <= 53) return 'Andhra Pradesh';
  if (prefix2 >= 56 && prefix2 <= 59) return 'Karnataka';
  if (prefix2 >= 60 && prefix2 <= 64) return 'Tamil Nadu';
  if (prefix2 >= 67 && prefix2 <= 69) return 'Kerala';
  if (prefix2 >= 70 && prefix2 <= 74) return 'West Bengal';
  if (prefix2 >= 75 && prefix2 <= 77) return 'Odisha';
  if (prefix2 === 78) return 'Assam';
  if (prefix2 >= 80 && prefix2 <= 85) return 'Bihar';
  return '';
}

export async function lookupIndianPincode(
  rawPincode: string
): Promise<{ city: string; state: string } | null> {
  const pin = rawPincode.replace(/\D/g, '').slice(0, 6);
  if (pin.length !== 6) return null;

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
    if (res.ok) {
      const data = (await res.json()) as Array<{
        Status?: string;
        PostOffice?: Array<{
          Name?: string;
          Block?: string;
          Taluk?: string;
          District?: string;
          State?: string;
        }>;
      }>;
      const po = data?.[0]?.Status === 'Success' ? data[0].PostOffice?.[0] : undefined;
      if (po?.District && po?.State) {
        const rawSub = (po.Block && po.Block !== 'NA' ? po.Block : po.Taluk && po.Taluk !== 'NA' ? po.Taluk : po.Name) || '';
        const sub = rawSub.trim();
        const cityDisplay =
          sub && sub.toLowerCase() !== po.District.trim().toLowerCase()
            ? `${sub}, ${po.District}`
            : po.District;
        return { city: cityDisplay, state: po.State };
      }
    }
  } catch {
    // Fallback to local Indian pincode prefix map
  }

  const exact3 = PINCODE_PREFIX_CITIES[pin.slice(0, 3)];
  if (exact3) return exact3;

  const state = getStateByTwoDigits(Number(pin.slice(0, 2)));
  return state ? { city: '', state } : null;
}
