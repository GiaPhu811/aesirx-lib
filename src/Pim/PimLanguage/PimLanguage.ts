/*
 * @copyright   Copyright (C) 2022 AesirX. All rights reserved.
 * @license     GNU General Public License version 3, see LICENSE.
 */

import PimLanguageRoute from './PimLanguageRoute';
import axios from 'axios';

class AesirxPimLanguageApiService {
  route: any = null;

  constructor() {
    this.route = new PimLanguageRoute();
  }

  getList = async (filter: any = {}) => {
    try {
      const data = await this.route.getList(filter);
      let items: any[] = [];

      if (data?._embedded?.item) {
        items = data._embedded.item.map((o: any) => ({
          label: o?.name ?? '',
          value: o?.code ?? '',
          isDefault: !!o?.is_default,
          code: o?.code ?? '',
          flag: o?.flag ?? '',
        }));
      }

      return items;
    } catch (error) {
      if (axios.isCancel(error)) {
        return { message: 'isCancel' };
      } else throw error;
    }
  };
}

export { AesirxPimLanguageApiService };
